import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { FEE_PER_HEAD, PARTICIPANT_CAP } from '@/src/config';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase/client';
import type { TeamMemberInput, TeamRecord } from '@/src/lib/firebase/types';
import {
  normalizeEmail,
  validateTeamRegistrationInput,
  type CompressedProofImage,
  type TeamRegistrationInput,
} from '@/src/lib/validation/schemas';

export function subscribeMyTeam(
  uid: string,
  onData: (team: TeamRecord | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const ref = doc(db, 'teams', uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as TeamRecord);
      } else {
        onData(null);
      }
    },
    (err) => {
      if (onError) {
        onError(err);
      } else {
        handleFirestoreError(err, OperationType.GET, `teams/${uid}`);
      }
    }
  );
}

export interface SubmitRegistrationParams {
  uid: string;
  leadEmail: string;
  input: TeamRegistrationInput;
  receiptProof: CompressedProofImage;
  memberIdProofs: CompressedProofImage[]; // length === 1 + input.members.length
}

export async function registerTeamTransaction({
  uid,
  leadEmail,
  input,
  receiptProof,
  memberIdProofs,
}: SubmitRegistrationParams): Promise<TeamRecord> {
  const validation = validateTeamRegistrationInput({ ...input, leadEmail });
  if (!validation.valid || !validation.utrNormalized) {
    throw new Error(validation.error ?? 'Invalid registration details.');
  }

  const utrNormalized = validation.utrNormalized;
  const memberCount = 1 + input.members.length;
  if (memberIdProofs.length !== memberCount) {
    throw new Error(`Please upload one college ID proof for all ${memberCount} team members.`);
  }
  if (!receiptProof?.dataUrl || receiptProof.byteSize > 153600) {
    throw new Error('Payment receipt image is missing or exceeds 150 KB.');
  }
  for (let i = 0; i < memberIdProofs.length; i += 1) {
    if (!memberIdProofs[i]?.dataUrl || memberIdProofs[i].byteSize > 153600) {
      throw new Error(`College ID proof for member #${i + 1} is missing or exceeds 150 KB.`);
    }
  }

  const cleanMembers: TeamMemberInput[] = input.members.map((m) => ({
    name: m.name.trim(),
    college: m.college.trim(),
    collegeId: m.collegeId.trim(),
    email: normalizeEmail(m.email),
  }));

  const paymentAmount = memberCount * FEE_PER_HEAD;
  const submissionRef = `SUB-${uid.slice(0, 6).toUpperCase()}`;

  const publicRef = doc(db, 'settings', 'public');
  const teamRef = doc(db, 'teams', uid);
  const utrRef = doc(db, 'utrIndex', utrNormalized);

  try {
    const createdTeam = await runTransaction(db, async (tx) => {
      // Phase 1: All reads BEFORE any writes
      const [publicSnap, existingTeamSnap, existingUtrSnap] = await Promise.all([
        tx.get(publicRef),
        tx.get(teamRef),
        tx.get(utrRef),
      ]);

      if (existingTeamSnap.exists()) {
        throw new Error('A team registration already exists for this Google account.');
      }

      const publicData = publicSnap.exists()
        ? publicSnap.data()
        : {
            participantsRegistered: 0,
            registrationOpen: true,
            capacity: PARTICIPANT_CAP,
            feePerHead: FEE_PER_HEAD,
          };

      const registrationOpen =
        typeof publicData.registrationOpen === 'boolean' ? publicData.registrationOpen : true;
      const capacity =
        typeof publicData.capacity === 'number' ? publicData.capacity : PARTICIPANT_CAP;
      const participantsRegistered =
        typeof publicData.participantsRegistered === 'number'
          ? publicData.participantsRegistered
          : 0;

      if (!registrationOpen) {
        throw new Error('Registrations are currently closed by the organisers.');
      }

      if (participantsRegistered + memberCount > capacity) {
        throw new Error(
          `Capacity reached (${capacity} participants). Only ${Math.max(
            0,
            capacity - participantsRegistered
          )} participant slot(s) remain.`
        );
      }

      let duplicateUtr = false;
      let duplicateOfUid: string | null = null;
      let firstTeamExists = false;

      if (existingUtrSnap.exists()) {
        const firstUid = String(existingUtrSnap.data().teamUid ?? '');
        if (firstUid && firstUid !== uid) {
          duplicateUtr = true;
          duplicateOfUid = firstUid;
          const firstTeamSnap = await tx.get(doc(db, 'teams', firstUid));
          firstTeamExists = firstTeamSnap.exists();
        }
      }

      // Phase 2: All writes AFTER reads
      const newTeamData: TeamRecord = {
        uid,
        leadEmail: normalizeEmail(leadEmail),
        teamName: input.teamName.trim(),
        theme: input.theme,
        leadName: input.leadName.trim(),
        leadPhone: input.leadPhone.trim(),
        leadCollege: input.leadCollege.trim(),
        leadDepartment: input.leadDepartment.trim(),
        leadYear: input.leadYear.trim(),
        leadCollegeId: input.leadCollegeId.trim(),
        members: cleanMembers,
        memberCount,
        abstract: input.abstract.trim(),
        utrRaw: input.utrRaw.trim(),
        utrNormalized,
        paymentAmount,
        declarationsAccepted: true,
        paymentStatus: duplicateUtr ? 'Duplicate UTR' : 'Pending',
        staffStatus: duplicateUtr ? 'Hold' : 'Pending',
        teamId: null,
        isFinalist: false,
        duplicateUtr,
        duplicateOfUid,
        rejectionReason: duplicateUtr
          ? 'Duplicate UTR submitted across multiple teams. Pending verification.'
          : null,
        paymentRejectionReason: duplicateUtr
          ? 'Duplicate UTR detected automatically during submission.'
          : null,
        submissionRef,
        demo: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      tx.set(teamRef, newTeamData);

      if (!existingUtrSnap.exists()) {
        tx.set(utrRef, {
          utrNormalized,
          teamUid: uid,
          createdAt: serverTimestamp(),
        });
      } else if (duplicateUtr && duplicateOfUid && firstTeamExists) {
        tx.update(doc(db, 'teams', duplicateOfUid), {
          duplicateUtr: true,
          duplicateOfUid: uid,
          paymentStatus: 'Duplicate UTR',
          staffStatus: 'Hold',
          updatedAt: serverTimestamp(),
        });
      }

      if (publicSnap.exists()) {
        tx.update(publicRef, {
          participantsRegistered: participantsRegistered + memberCount,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.set(publicRef, {
          participantsRegistered: memberCount,
          registrationOpen: true,
          capacity: PARTICIPANT_CAP,
          feePerHead: FEE_PER_HEAD,
          updatedAt: serverTimestamp(),
        });
      }

      const receiptId = `${uid}_receipt`;
      tx.set(doc(db, 'proofs', receiptId), {
        id: receiptId,
        teamUid: uid,
        kind: 'receipt',
        memberIndex: 0,
        label: 'Payment Receipt',
        mimeType: 'image/jpeg',
        dataUrl: receiptProof.dataUrl,
        byteSize: receiptProof.byteSize,
        createdAt: serverTimestamp(),
      });

      const allLabels = [
        `Lead ID — ${input.leadName.trim()}`,
        ...cleanMembers.map((m, idx) => `Member ${idx + 2} ID — ${m.name}`),
      ];
      for (let i = 0; i < memberIdProofs.length; i += 1) {
        const proofId = `${uid}_id_${i}`;
        tx.set(doc(db, 'proofs', proofId), {
          id: proofId,
          teamUid: uid,
          kind: 'member_id',
          memberIndex: i,
          label: allLabels[i],
          mimeType: 'image/jpeg',
          dataUrl: memberIdProofs[i].dataUrl,
          byteSize: memberIdProofs[i].byteSize,
          createdAt: serverTimestamp(),
        });
      }

      return newTeamData;
    });

    return createdTeam;
  } catch (error) {
    if (error instanceof Error && (
      error.message.includes('already exists') ||
      error.message.includes('Capacity reached') ||
      error.message.includes('closed') ||
      error.message.includes('Invalid') ||
      error.message.includes('exceeds 150 KB')
    )) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, `teams/${uid}`);
  }
}
