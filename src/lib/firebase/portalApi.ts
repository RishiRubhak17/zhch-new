import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  CONTACT_EMAIL,
  EVENT_NAME,
  FEE_PER_HEAD,
  FINALISTS,
  formatTeamId,
  OWNER_EMAIL,
  PARTICIPANT_CAP,
} from '@/src/config';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase/client';
import type {
  AuditLogRecord,
  EmailQueueRecord,
  PortalRole,
  ProofRecord,
  RoleRecord,
  ScheduleMilestone,
  TeamRecord,
} from '@/src/lib/firebase/types';
import { normalizeEmail, validateReviewReason } from '@/src/lib/validation/schemas';

export function buildMailtoHref(to: string, subject: string, body: string): string {
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export async function resolvePortalRole(email: string): Promise<PortalRole | null> {
  const emailLower = normalizeEmail(email);
  if (!emailLower) return null;
  const roleRef = doc(db, 'roles', emailLower);

  try {
    const snap = await getDoc(roleRef);
    if (snap.exists()) {
      const data = snap.data() as RoleRecord;
      return data.role ?? null;
    }

    if (emailLower === OWNER_EMAIL) {
      const bootstrapRole: RoleRecord = {
        email: emailLower,
        role: 'admin',
        addedBy: emailLower,
        updatedAt: serverTimestamp(),
      };
      await setDoc(roleRef, bootstrapRole);
      return 'admin';
    }

    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `roles/${emailLower}`);
  }
}

export async function fetchTeamProofs(teamUid: string): Promise<ProofRecord[]> {
  try {
    const q = query(collection(db, 'proofs'), where('teamUid', '==', teamUid), limit(10));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as ProofRecord)
      .sort((a, b) => {
        if (a.kind !== b.kind) return a.kind === 'receipt' ? -1 : 1;
        return a.memberIndex - b.memberIndex;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `proofs?teamUid=${teamUid}`);
  }
}

export async function fetchPortalRoles(): Promise<RoleRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'roles'), limit(100)));
    return snap.docs.map((d) => d.data() as RoleRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'roles');
  }
}

export async function upsertPortalRole(
  targetEmail: string,
  role: PortalRole,
  actorEmail: string
): Promise<void> {
  const cleanEmail = normalizeEmail(targetEmail);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Enter a valid email address.');
  }
  if (cleanEmail === OWNER_EMAIL && role !== 'admin') {
    throw new Error('The primary owner account must remain an admin.');
  }

  try {
    await setDoc(doc(db, 'roles', cleanEmail), {
      email: cleanEmail,
      role,
      addedBy: normalizeEmail(actorEmail),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `roles/${cleanEmail}`);
  }
}

export async function deletePortalRole(targetEmail: string): Promise<void> {
  const cleanEmail = normalizeEmail(targetEmail);
  if (cleanEmail === OWNER_EMAIL) {
    throw new Error('The primary owner admin account cannot be removed.');
  }
  try {
    await deleteDoc(doc(db, 'roles', cleanEmail));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `roles/${cleanEmail}`);
  }
}

// ============================================================================
// COLLEGE PAYMENT VERIFICATION ACTIONS
// ============================================================================

export async function collegeApprovePayment(teamUid: string, actorEmail: string): Promise<void> {
  const teamRef = doc(db, 'teams', teamUid);
  const auditId = `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const auditRef = doc(db, 'auditLog', auditId);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(teamRef);
      if (!snap.exists()) throw new Error('Team record not found.');
      const team = snap.data() as TeamRecord;

      const expectedFee = team.memberCount * FEE_PER_HEAD;
      if (team.paymentAmount !== expectedFee) {
        throw new Error(
          `Fee mismatch: recorded ₹${team.paymentAmount}, expected ₹${expectedFee} (${team.memberCount} × ₹${FEE_PER_HEAD}).`
        );
      }

      const prevStatus = team.paymentStatus;
      tx.update(teamRef, {
        paymentStatus: 'Approved',
        duplicateUtr: false,
        paymentRejectionReason: null,
        staffStatus: team.staffStatus === 'Hold' && team.duplicateUtr ? 'Pending' : team.staffStatus,
        updatedAt: serverTimestamp(),
      });

      const log: AuditLogRecord = {
        id: auditId,
        actorEmail: normalizeEmail(actorEmail),
        actorRole: 'college',
        teamUid,
        teamName: team.teamName,
        action: 'college_approve_payment',
        field: 'paymentStatus',
        fromStatus: prevStatus,
        toStatus: 'Approved',
        reason: `Verified ₹${expectedFee} (${team.memberCount} × ₹${FEE_PER_HEAD}) for UTR ${team.utrNormalized}`,
        createdAt: serverTimestamp(),
      };
      tx.set(auditRef, log);
    });
  } catch (error) {
    if (error instanceof Error && (error.message.includes('Fee mismatch') || error.message.includes('not found'))) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, `teams/${teamUid}`);
  }
}

export async function collegeRejectOrMarkDuplicate(
  teamUid: string,
  decision: 'Rejected' | 'Duplicate UTR',
  actorEmail: string,
  reason: string
): Promise<void> {
  const check = validateReviewReason(decision, reason);
  if (!check.valid) throw new Error(check.error);

  const cleanReason = reason.trim();
  const teamRef = doc(db, 'teams', teamUid);
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const auditId = `AUD-${suffix}`;
  const emailId = `EML-${suffix}`;

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(teamRef);
      if (!snap.exists()) throw new Error('Team record not found.');
      const team = snap.data() as TeamRecord;
      const prevStatus = team.paymentStatus;

      tx.update(teamRef, {
        paymentStatus: decision,
        duplicateUtr: decision === 'Duplicate UTR' ? true : team.duplicateUtr,
        staffStatus: decision === 'Duplicate UTR' ? 'Hold' : team.staffStatus,
        paymentRejectionReason: cleanReason,
        updatedAt: serverTimestamp(),
      });

      const emailDoc: EmailQueueRecord = {
        id: emailId,
        teamUid,
        teamId: team.teamId,
        to: team.leadEmail,
        subject:
          decision === 'Duplicate UTR'
            ? `${EVENT_NAME} — Payment Hold (Duplicate UTR Detected)`
            : `${EVENT_NAME} — Payment Verification Update Required`,
        body: [
          `Hello ${team.leadName},`,
          '',
          `Your registration for "${team.teamName}" (${team.submissionRef}) has received a payment verification update from Sri Vijay Vidyalaya College of Arts and Science:`,
          '',
          `Status: ${decision}`,
          `UTR Reference: ${team.utrNormalized}`,
          `Note: ${cleanReason}`,
          '',
          `If you have questions or supporting bank proof, reply to ${CONTACT_EMAIL}.`,
          '',
          `Regards,`,
          `Sri Vijay Vidyalaya College × Axiom Secure Crafts`,
        ].join('\n'),
        eventType: decision,
        status: 'Queued',
        createdBy: normalizeEmail(actorEmail),
        createdAt: serverTimestamp(),
        dispatchedAt: null,
        dispatchedBy: null,
      };
      tx.set(doc(db, 'emailQueue', emailId), emailDoc);

      const log: AuditLogRecord = {
        id: auditId,
        actorEmail: normalizeEmail(actorEmail),
        actorRole: 'college',
        teamUid,
        teamName: team.teamName,
        action: decision === 'Duplicate UTR' ? 'college_mark_duplicate' : 'college_reject_payment',
        field: 'paymentStatus',
        fromStatus: prevStatus,
        toStatus: decision,
        reason: cleanReason,
        createdAt: serverTimestamp(),
      };
      tx.set(doc(db, 'auditLog', auditId), log);
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('not found')) throw error;
    handleFirestoreError(error, OperationType.UPDATE, `teams/${teamUid}`);
  }
}

// ============================================================================
// STAFF / ADMIN VERIFICATION & GOVERNANCE ACTIONS
// ============================================================================

export async function staffApproveTeam(teamUid: string, actorEmail: string): Promise<string> {
  const teamRef = doc(db, 'teams', teamUid);
  const countersRef = doc(db, 'settings', 'counters');
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const auditId = `AUD-${suffix}`;
  const emailId = `EML-${suffix}`;

  try {
    return await runTransaction(db, async (tx) => {
      const [teamSnap, countersSnap] = await Promise.all([tx.get(teamRef), tx.get(countersRef)]);
      if (!teamSnap.exists()) throw new Error('Team record not found.');
      const team = teamSnap.data() as TeamRecord;

      if (team.paymentStatus !== 'Approved') {
        throw new Error(
          'Staff approval is blocked until Sri Vijay Vidyalaya College approves this team’s payment.'
        );
      }

      const counters = countersSnap.exists()
        ? countersSnap.data()
        : {
            nextTeamSeq: 1,
            finalistsCount: 0,
            registrationOpen: true,
            capacity: PARTICIPANT_CAP,
            feePerHead: FEE_PER_HEAD,
          };

      const nextSeq = typeof counters.nextTeamSeq === 'number' ? counters.nextTeamSeq : 1;
      const issuedTeamId = team.teamId ?? formatTeamId(nextSeq);
      const prevStatus = team.staffStatus;

      tx.update(teamRef, {
        staffStatus: 'Approved',
        teamId: issuedTeamId,
        rejectionReason: null,
        updatedAt: serverTimestamp(),
      });

      if (!team.teamId) {
        if (countersSnap.exists()) {
          tx.update(countersRef, {
            nextTeamSeq: nextSeq + 1,
            updatedAt: serverTimestamp(),
          });
        } else {
          tx.set(countersRef, {
            nextTeamSeq: nextSeq + 1,
            finalistsCount: 0,
            registrationOpen: true,
            capacity: PARTICIPANT_CAP,
            feePerHead: FEE_PER_HEAD,
            updatedAt: serverTimestamp(),
          });
        }
      }

      const emailDoc: EmailQueueRecord = {
        id: emailId,
        teamUid,
        teamId: issuedTeamId,
        to: team.leadEmail,
        subject: `${EVENT_NAME} — Official Team ID Confirmed (${issuedTeamId})`,
        body: [
          `Hello ${team.leadName},`,
          '',
          `Congratulations! Both Sri Vijay Vidyalaya College of Arts and Science (payment verification) and Axiom Secure Crafts (technical screening) have approved your registration for ${EVENT_NAME}.`,
          '',
          `Official Team ID: ${issuedTeamId}`,
          `Team Name: ${team.teamName}`,
          `Theme: ${team.theme}`,
          `Members: ${team.memberCount}`,
          `Event Date: 08 January 2027 (9:30 AM – 4:00 PM IST)`,
          '',
          `Present your Team ID (${issuedTeamId}) and original college ID cards at reporting.`,
          '',
          `Regards,`,
          `Axiom Secure Crafts × Sri Vijay Vidyalaya College of Arts and Science`,
          CONTACT_EMAIL,
        ].join('\n'),
        eventType: 'Approved',
        status: 'Queued',
        createdBy: normalizeEmail(actorEmail),
        createdAt: serverTimestamp(),
        dispatchedAt: null,
        dispatchedBy: null,
      };
      tx.set(doc(db, 'emailQueue', emailId), emailDoc);

      const log: AuditLogRecord = {
        id: auditId,
        actorEmail: normalizeEmail(actorEmail),
        actorRole: 'staff',
        teamUid,
        teamName: team.teamName,
        action: 'staff_approve_team',
        field: 'staffStatus',
        fromStatus: prevStatus,
        toStatus: `Approved (${issuedTeamId})`,
        reason: `Dual approval verified; sequential Team ID ${issuedTeamId} issued.`,
        createdAt: serverTimestamp(),
      };
      tx.set(doc(db, 'auditLog', auditId), log);

      return issuedTeamId;
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('blocked') || error.message.includes('not found'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, `teams/${teamUid}`);
  }
}

export async function staffRejectOrHoldTeam(
  teamUid: string,
  decision: 'Rejected' | 'Hold',
  actorEmail: string,
  reason: string
): Promise<void> {
  const check = validateReviewReason(decision, reason);
  if (!check.valid) throw new Error(check.error);

  const cleanReason = reason.trim();
  const teamRef = doc(db, 'teams', teamUid);
  const countersRef = doc(db, 'settings', 'counters');
  const publicRef = doc(db, 'settings', 'public');
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const auditId = `AUD-${suffix}`;
  const emailId = `EML-${suffix}`;

  try {
    await runTransaction(db, async (tx) => {
      const [teamSnap, countersSnap, publicSnap] = await Promise.all([
        tx.get(teamRef),
        tx.get(countersRef),
        tx.get(publicRef),
      ]);
      if (!teamSnap.exists()) throw new Error('Team record not found.');
      const team = teamSnap.data() as TeamRecord;
      const prevStatus = team.staffStatus;

      const clearFinalist = decision === 'Rejected' && team.isFinalist;

      tx.update(teamRef, {
        staffStatus: decision,
        isFinalist: clearFinalist ? false : team.isFinalist,
        rejectionReason: cleanReason,
        updatedAt: serverTimestamp(),
      });

      if (clearFinalist && countersSnap.exists()) {
        const curFinalists = Number(countersSnap.data().finalistsCount ?? 0);
        tx.update(countersRef, {
          finalistsCount: Math.max(0, curFinalists - 1),
          updatedAt: serverTimestamp(),
        });
      }

      if (decision === 'Rejected' && prevStatus !== 'Rejected' && publicSnap.exists()) {
        const curParticipants = Number(publicSnap.data().participantsRegistered ?? 0);
        tx.update(publicRef, {
          participantsRegistered: Math.max(0, curParticipants - team.memberCount),
          updatedAt: serverTimestamp(),
        });
      }

      const emailDoc: EmailQueueRecord = {
        id: emailId,
        teamUid,
        teamId: team.teamId,
        to: team.leadEmail,
        subject:
          decision === 'Hold'
            ? `${EVENT_NAME} — Registration Placed on Hold (${team.teamName})`
            : `${EVENT_NAME} — Registration Status Update (${team.teamName})`,
        body: [
          `Hello ${team.leadName},`,
          '',
          `Axiom Secure Crafts has updated the technical screening status for team "${team.teamName}":`,
          '',
          `Status: ${decision}`,
          `Reason: ${cleanReason}`,
          '',
          `For enquiries, contact ${CONTACT_EMAIL}.`,
          '',
          `Regards,`,
          `Axiom Secure Crafts`,
        ].join('\n'),
        eventType: decision,
        status: 'Queued',
        createdBy: normalizeEmail(actorEmail),
        createdAt: serverTimestamp(),
        dispatchedAt: null,
        dispatchedBy: null,
      };
      tx.set(doc(db, 'emailQueue', emailId), emailDoc);

      const log: AuditLogRecord = {
        id: auditId,
        actorEmail: normalizeEmail(actorEmail),
        actorRole: 'staff',
        teamUid,
        teamName: team.teamName,
        action: decision === 'Hold' ? 'staff_hold_team' : 'staff_reject_team',
        field: 'staffStatus',
        fromStatus: prevStatus,
        toStatus: decision,
        reason: cleanReason,
        createdAt: serverTimestamp(),
      };
      tx.set(doc(db, 'auditLog', auditId), log);
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('not found')) throw error;
    handleFirestoreError(error, OperationType.UPDATE, `teams/${teamUid}`);
  }
}

export async function staffToggleFinalist(
  teamUid: string,
  makeFinalist: boolean,
  actorEmail: string
): Promise<void> {
  const teamRef = doc(db, 'teams', teamUid);
  const countersRef = doc(db, 'settings', 'counters');
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const auditId = `AUD-${suffix}`;

  try {
    await runTransaction(db, async (tx) => {
      const [teamSnap, countersSnap] = await Promise.all([tx.get(teamRef), tx.get(countersRef)]);
      if (!teamSnap.exists()) throw new Error('Team record not found.');
      const team = teamSnap.data() as TeamRecord;

      if (makeFinalist && team.staffStatus !== 'Approved') {
        throw new Error('Only Approved teams with an official Team ID can be marked as finalists.');
      }
      if (team.isFinalist === makeFinalist) return;

      const currentCount = countersSnap.exists()
        ? Number(countersSnap.data().finalistsCount ?? 0)
        : 0;

      if (makeFinalist && currentCount >= FINALISTS) {
        throw new Error(`Finalist cap reached (${FINALISTS} teams maximum).`);
      }

      const nextCount = makeFinalist ? currentCount + 1 : Math.max(0, currentCount - 1);

      tx.update(teamRef, {
        isFinalist: makeFinalist,
        updatedAt: serverTimestamp(),
      });

      if (countersSnap.exists()) {
        tx.update(countersRef, {
          finalistsCount: nextCount,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.set(countersRef, {
          nextTeamSeq: 1,
          finalistsCount: nextCount,
          registrationOpen: true,
          capacity: PARTICIPANT_CAP,
          feePerHead: FEE_PER_HEAD,
          updatedAt: serverTimestamp(),
        });
      }

      const log: AuditLogRecord = {
        id: auditId,
        actorEmail: normalizeEmail(actorEmail),
        actorRole: 'staff',
        teamUid,
        teamName: team.teamName,
        action: makeFinalist ? 'staff_mark_finalist' : 'staff_unmark_finalist',
        field: 'isFinalist',
        fromStatus: String(team.isFinalist),
        toStatus: String(makeFinalist),
        reason: makeFinalist
          ? `Shortlisted among top ${FINALISTS} Final Round Brainstorm teams.`
          : 'Removed from Final Round Brainstorm shortlist.',
        createdAt: serverTimestamp(),
      };
      tx.set(doc(db, 'auditLog', auditId), log);
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('Finalist cap') || error.message.includes('Only Approved'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, `teams/${teamUid}`);
  }
}

export async function markEmailDispatched(emailId: string, actorEmail: string): Promise<void> {
  const cleanActor = normalizeEmail(actorEmail);
  try {
    await updateDoc(doc(db, 'emailQueue', emailId), {
      status: 'Dispatched',
      dispatchedAt: serverTimestamp(),
      dispatchedBy: cleanActor,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `emailQueue/${emailId}`);
  }
}

export async function saveScheduleMilestones(
  milestones: ScheduleMilestone[],
  actorEmail: string
): Promise<void> {
  const cleanActor = normalizeEmail(actorEmail);
  try {
    const batch = writeBatch(db);
    for (const m of milestones) {
      batch.set(doc(db, 'schedule', m.id), {
        ...m,
        updatedAt: serverTimestamp(),
        updatedBy: cleanActor,
      });
    }
    const auditId = `AUD-${Date.now()}-SCH`;
    batch.set(doc(db, 'auditLog', auditId), {
      id: auditId,
      actorEmail: cleanActor,
      actorRole: 'staff',
      teamUid: 'schedule',
      teamName: 'Event Schedule',
      action: 'schedule_updated',
      field: 'schedule',
      fromStatus: 'Previous',
      toStatus: 'Updated',
      reason: 'Updated published schedule milestones.',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'schedule');
  }
}

export async function setRegistrationOpenState(
  registrationOpen: boolean,
  actorEmail: string
): Promise<void> {
  const publicRef = doc(db, 'settings', 'public');
  const countersRef = doc(db, 'settings', 'counters');
  try {
    await runTransaction(db, async (tx) => {
      const [pubSnap, cntSnap] = await Promise.all([tx.get(publicRef), tx.get(countersRef)]);
      if (pubSnap.exists()) {
        tx.update(publicRef, { registrationOpen, updatedAt: serverTimestamp() });
      } else {
        tx.set(publicRef, {
          participantsRegistered: 0,
          registrationOpen,
          capacity: PARTICIPANT_CAP,
          feePerHead: FEE_PER_HEAD,
          updatedAt: serverTimestamp(),
        });
      }
      if (cntSnap.exists()) {
        tx.update(countersRef, { registrationOpen, updatedAt: serverTimestamp() });
      } else {
        tx.set(countersRef, {
          nextTeamSeq: 1,
          finalistsCount: 0,
          registrationOpen,
          capacity: PARTICIPANT_CAP,
          feePerHead: FEE_PER_HEAD,
          updatedAt: serverTimestamp(),
        });
      }
      const auditId = `AUD-${Date.now()}-REG`;
      tx.set(doc(db, 'auditLog', auditId), {
        id: auditId,
        actorEmail: normalizeEmail(actorEmail),
        actorRole: 'staff',
        teamUid: 'settings/public',
        teamName: 'Registration Gate',
        action: 'toggle_registration',
        field: 'registrationOpen',
        fromStatus: String(!registrationOpen),
        toStatus: String(registrationOpen),
        reason: registrationOpen ? 'Opened public registration.' : 'Closed public registration.',
        createdAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'settings/public');
  }
}

// ============================================================================
// ADMIN-ONLY DEMO DATA SEEDING & CLEANUP (demo: true)
// ============================================================================

export async function loadDemoData(actorEmail: string): Promise<number> {
  const cleanActor = normalizeEmail(actorEmail);
  try {
    const existingDemo = await getDocs(
      query(collection(db, 'teams'), where('demo', '==', true), limit(1))
    );
    if (!existingDemo.empty) {
      throw new Error('Demo records are already loaded. Delete demo data first before reloading.');
    }

    const demoTeams: Omit<TeamRecord, 'createdAt' | 'updatedAt'>[] = [
      {
        uid: 'demo_team_01',
        leadEmail: 'ananya.demo@svvcollege.edu.in',
        teamName: 'Aegis Grid',
        theme: 'Cybersecurity',
        leadName: 'Ananya Krishnan',
        leadPhone: '9876543210',
        leadCollege: 'Sri Vijay Vidyalaya College of Arts and Science',
        leadDepartment: 'B.Sc Computer Science',
        leadYear: 'III Year',
        leadCollegeId: 'SVV24CS014',
        members: [
          {
            name: 'Divya Bharathi S.',
            college: 'Sri Vijay Vidyalaya College of Arts and Science',
            collegeId: 'SVV24CS019',
            email: 'divya.demo@svvcollege.edu.in',
          },
          {
            name: 'Nandhini R.',
            college: 'Sri Vijay Vidyalaya College of Arts and Science',
            collegeId: 'SVV24CS027',
            email: 'nandhini.demo@svvcollege.edu.in',
          },
        ],
        memberCount: 3,
        abstract:
          'Zero-trust session quarantine and anomalous lateral movement detector built for campus identity infrastructure.',
        utrRaw: 'UTR420918273611',
        utrNormalized: 'UTR420918273611',
        paymentAmount: 750,
        declarationsAccepted: true,
        paymentStatus: 'Approved',
        staffStatus: 'Approved',
        teamId: 'ZH-2027-001',
        isFinalist: true,
        duplicateUtr: false,
        duplicateOfUid: null,
        rejectionReason: null,
        paymentRejectionReason: null,
        submissionRef: 'SUB-DEMO01',
        demo: true,
      },
      {
        uid: 'demo_team_02',
        leadEmail: 'kavya.demo@psgtech.ac.in',
        teamName: 'Pulse Ledger',
        theme: 'FinTech',
        leadName: 'Kavya Natarajan',
        leadPhone: '9845123456',
        leadCollege: 'PSG College of Arts and Science',
        leadDepartment: 'B.Com FinTech',
        leadYear: 'II Year',
        leadCollegeId: 'PSG25FT008',
        members: [
          {
            name: 'Harini M.',
            college: 'PSG College of Arts and Science',
            collegeId: 'PSG25FT012',
            email: 'harini.demo@psgtech.ac.in',
          },
          {
            name: 'Keerthana P.',
            college: 'PSG College of Arts and Science',
            collegeId: 'PSG25FT019',
            email: 'keerthana.demo@psgtech.ac.in',
          },
          {
            name: 'Soundarya V.',
            college: 'PSG College of Arts and Science',
            collegeId: 'PSG25FT033',
            email: 'soundarya.demo@psgtech.ac.in',
          },
        ],
        memberCount: 4,
        abstract:
          'Offline-first UPI micro-settlement queue with cryptographic dispute receipts for rural cooperative merchants.',
        utrRaw: 'UTR991827364512',
        utrNormalized: 'UTR991827364512',
        paymentAmount: 1000,
        declarationsAccepted: true,
        paymentStatus: 'Approved',
        staffStatus: 'Pending',
        teamId: null,
        isFinalist: false,
        duplicateUtr: false,
        duplicateOfUid: null,
        rejectionReason: null,
        paymentRejectionReason: null,
        submissionRef: 'SUB-DEMO02',
        demo: true,
      },
      {
        uid: 'demo_team_03',
        leadEmail: 'meera.demo@periyaruniversity.ac.in',
        teamName: 'Kaveri Telemetry',
        theme: 'AgriTech',
        leadName: 'Meera Sundaram',
        leadPhone: '9789012345',
        leadCollege: 'Periyar University Constituent College',
        leadDepartment: 'M.Sc Data Science',
        leadYear: 'PG I Year',
        leadCollegeId: 'PUC26DS004',
        members: [
          {
            name: 'Abinaya K.',
            college: 'Periyar University Constituent College',
            collegeId: 'PUC26DS009',
            email: 'abinaya.demo@periyaruniversity.ac.in',
          },
        ],
        memberCount: 2,
        abstract:
          'Cold-chain thermal excursion monitor and SMS cooperative rerouting engine during grid outages.',
        utrRaw: 'UTR550192837465',
        utrNormalized: 'UTR550192837465',
        paymentAmount: 500,
        declarationsAccepted: true,
        paymentStatus: 'Pending',
        staffStatus: 'Pending',
        teamId: null,
        isFinalist: false,
        duplicateUtr: false,
        duplicateOfUid: null,
        rejectionReason: null,
        paymentRejectionReason: null,
        submissionRef: 'SUB-DEMO03',
        demo: true,
      },
      {
        uid: 'demo_team_04',
        leadEmail: 'priya.demo@kct.ac.in',
        teamName: 'Triage Core',
        theme: 'HealthTech',
        leadName: 'Priya Dharshini R.',
        leadPhone: '9654321098',
        leadCollege: 'Kumaraguru College of Technology',
        leadDepartment: 'B.E. Biomedical Engineering',
        leadYear: 'III Year',
        leadCollegeId: 'KCT24BM041',
        members: [
          {
            name: 'Swathi N.',
            college: 'Kumaraguru College of Technology',
            collegeId: 'KCT24BM048',
            email: 'swathi.demo@kct.ac.in',
          },
          {
            name: 'Janani B.',
            college: 'Kumaraguru College of Technology',
            collegeId: 'KCT24BM052',
            email: 'janani.demo@kct.ac.in',
          },
        ],
        memberCount: 3,
        abstract:
          'Severity-weighted emergency intake buffer with conflict-free ambulance handoff synchronization.',
        utrRaw: 'UTR778899001122',
        utrNormalized: 'UTR778899001122',
        paymentAmount: 750,
        declarationsAccepted: true,
        paymentStatus: 'Duplicate UTR',
        staffStatus: 'Hold',
        teamId: null,
        isFinalist: false,
        duplicateUtr: true,
        duplicateOfUid: 'demo_team_05',
        rejectionReason: 'Duplicate UTR flagged across multiple teams.',
        paymentRejectionReason: 'Duplicate UTR matched against demo_team_05.',
        submissionRef: 'SUB-DEMO04',
        demo: true,
      },
      {
        uid: 'demo_team_05',
        leadEmail: 'vidya.demo@kct.ac.in',
        teamName: 'Monolith Vault',
        theme: 'EduTech',
        leadName: 'Vidya Lakshmi T.',
        leadPhone: '9123456780',
        leadCollege: 'Kumaraguru College of Technology',
        leadDepartment: 'B.Tech IT',
        leadYear: 'IV Year',
        leadCollegeId: 'KCT23IT011',
        members: [
          {
            name: 'Shruti G.',
            college: 'Kumaraguru College of Technology',
            collegeId: 'KCT23IT029',
            email: 'shruti.demo@kct.ac.in',
          },
        ],
        memberCount: 2,
        abstract:
          'Delta-synced offline lab assessment bundle preserving exam integrity over 2G links.',
        utrRaw: 'UTR778899001122',
        utrNormalized: 'UTR778899001122',
        paymentAmount: 500,
        declarationsAccepted: true,
        paymentStatus: 'Duplicate UTR',
        staffStatus: 'Hold',
        teamId: null,
        isFinalist: false,
        duplicateUtr: true,
        duplicateOfUid: 'demo_team_04',
        rejectionReason: 'Duplicate UTR flagged across multiple teams.',
        paymentRejectionReason: 'Duplicate UTR matched against demo_team_04.',
        submissionRef: 'SUB-DEMO05',
        demo: true,
      },
    ];

    const pubRef = doc(db, 'settings', 'public');
    const cntRef = doc(db, 'settings', 'counters');
    const [pubSnap, cntSnap] = await Promise.all([getDoc(pubRef), getDoc(cntRef)]);

    const currentParticipants = pubSnap.exists()
      ? Number(pubSnap.data().participantsRegistered ?? 0)
      : 0;
    const currentSeq = cntSnap.exists() ? Number(cntSnap.data().nextTeamSeq ?? 1) : 1;
    const currentFinalists = cntSnap.exists() ? Number(cntSnap.data().finalistsCount ?? 0) : 0;

    const addedParticipants = demoTeams.reduce((acc, t) => acc + t.memberCount, 0);

    const batch = writeBatch(db);
    for (const t of demoTeams) {
      batch.set(doc(db, 'teams', t.uid), {
        ...t,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'utrIndex', 'UTR420918273611'), {
      utrNormalized: 'UTR420918273611',
      teamUid: 'demo_team_01',
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'utrIndex', 'UTR991827364512'), {
      utrNormalized: 'UTR991827364512',
      teamUid: 'demo_team_02',
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'utrIndex', 'UTR550192837465'), {
      utrNormalized: 'UTR550192837465',
      teamUid: 'demo_team_03',
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'utrIndex', 'UTR778899001122'), {
      utrNormalized: 'UTR778899001122',
      teamUid: 'demo_team_04',
      createdAt: serverTimestamp(),
    });

    batch.set(doc(db, 'emailQueue', 'EML-DEMO-01'), {
      id: 'EML-DEMO-01',
      teamUid: 'demo_team_01',
      teamId: 'ZH-2027-001',
      to: 'ananya.demo@svvcollege.edu.in',
      subject: `${EVENT_NAME} — Official Team ID Confirmed (ZH-2027-001)`,
      body: `Hello Ananya Krishnan,\n\nYour team "Aegis Grid" is verified and assigned Team ID ZH-2027-001.\n\nRegards,\nAxiom Secure Crafts × Sri Vijay Vidyalaya College`,
      eventType: 'Approved',
      status: 'Queued',
      createdBy: cleanActor,
      createdAt: serverTimestamp(),
      dispatchedAt: null,
      dispatchedBy: null,
    });

    batch.set(pubRef, {
      participantsRegistered: Math.min(PARTICIPANT_CAP, currentParticipants + addedParticipants),
      registrationOpen: true,
      capacity: PARTICIPANT_CAP,
      feePerHead: FEE_PER_HEAD,
      updatedAt: serverTimestamp(),
    });

    batch.set(cntRef, {
      nextTeamSeq: Math.max(currentSeq, 2),
      finalistsCount: Math.min(FINALISTS, currentFinalists + 1),
      registrationOpen: true,
      capacity: PARTICIPANT_CAP,
      feePerHead: FEE_PER_HEAD,
      updatedAt: serverTimestamp(),
    });

    const auditId = `AUD-${Date.now()}-DEMO`;
    batch.set(doc(db, 'auditLog', auditId), {
      id: auditId,
      actorEmail: cleanActor,
      actorRole: 'admin',
      teamUid: 'demo',
      teamName: 'Demo Seed',
      action: 'load_demo_data',
      field: 'demo',
      fromStatus: '0',
      toStatus: String(demoTeams.length),
      reason: `Admin loaded ${demoTeams.length} demo teams (flagged demo: true).`,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return demoTeams.length;
  } catch (error) {
    if (error instanceof Error && error.message.includes('already loaded')) throw error;
    handleFirestoreError(error, OperationType.WRITE, 'teams/demo');
  }
}

export async function deleteDemoData(actorEmail: string): Promise<number> {
  const cleanActor = normalizeEmail(actorEmail);
  try {
    const demoSnap = await getDocs(
      query(collection(db, 'teams'), where('demo', '==', true), limit(50))
    );
    if (demoSnap.empty) return 0;

    const allTeamsSnap = await getDocs(query(collection(db, 'teams'), limit(200)));
    const demoTeams = demoSnap.docs.map((d) => d.data() as TeamRecord);
    const nonDemoActive = allTeamsSnap.docs
      .map((d) => d.data() as TeamRecord)
      .filter((t) => !t.demo && t.staffStatus !== 'Rejected');

    const nextParticipants = nonDemoActive.reduce((sum, t) => sum + t.memberCount, 0);
    const nextFinalists = nonDemoActive.filter((t) => t.isFinalist).length;

    const batch = writeBatch(db);
    for (const d of demoSnap.docs) {
      batch.delete(d.ref);
    }
    const demoUtrs = Array.from(new Set(demoTeams.map((t) => t.utrNormalized)));
    for (const utr of demoUtrs) {
      batch.delete(doc(db, 'utrIndex', utr));
    }
    batch.delete(doc(db, 'emailQueue', 'EML-DEMO-01'));

    batch.set(doc(db, 'settings', 'public'), {
      participantsRegistered: nextParticipants,
      registrationOpen: true,
      capacity: PARTICIPANT_CAP,
      feePerHead: FEE_PER_HEAD,
      updatedAt: serverTimestamp(),
    });

    const cntSnap = await getDoc(doc(db, 'settings', 'counters'));
    const curSeq = cntSnap.exists() ? Number(cntSnap.data().nextTeamSeq ?? 1) : 1;
    batch.set(doc(db, 'settings', 'counters'), {
      nextTeamSeq: nonDemoActive.length === 0 ? 1 : curSeq,
      finalistsCount: nextFinalists,
      registrationOpen: true,
      capacity: PARTICIPANT_CAP,
      feePerHead: FEE_PER_HEAD,
      updatedAt: serverTimestamp(),
    });

    const auditId = `AUD-${Date.now()}-DEL`;
    batch.set(doc(db, 'auditLog', auditId), {
      id: auditId,
      actorEmail: cleanActor,
      actorRole: 'admin',
      teamUid: 'demo',
      teamName: 'Demo Cleanup',
      action: 'delete_demo_data',
      field: 'demo',
      fromStatus: String(demoSnap.size),
      toStatus: '0',
      reason: `Removed ${demoSnap.size} demo team records.`,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return demoSnap.size;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'teams/demo');
  }
}

export async function fetchRecentAuditLogs(): Promise<AuditLogRecord[]> {
  try {
    const q = query(collection(db, 'auditLog'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AuditLogRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'auditLog');
  }
}
