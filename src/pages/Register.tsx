import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Check,
  Clock,
  FileCheck2,
  LogOut,
  Plus,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  FEE_PER_HEAD,
  PARTICIPANT_CAP,
  TEAM_MAX,
  TEAM_MIN,
  THEMES,
  type ThemeName,
} from '@/src/config';
import { EVENT_CONFIG } from '@/src/content/event';
import { usePageTitle } from '@/src/hooks/usePageTitle';
import { usePublicSettings } from '@/src/hooks/usePublicSettings';
import { auth, googleProvider } from '@/src/lib/firebase/client';
import { registerTeamTransaction, subscribeMyTeam } from '@/src/lib/firebase/registrationApi';
import type { TeamMemberInput, TeamRecord } from '@/src/lib/firebase/types';
import {
  compressImageToJpeg,
  validateTeamRegistrationInput,
  type CompressedProofImage,
} from '@/src/lib/validation/schemas';

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Prepare Team & Pay ₹250 / Head',
    detail:
      'Form a team of 2–4 women students, calculate ₹250 per member (₹500–₹1,000), and retain your UTR receipt plus one college ID proof per member.',
  },
  {
    num: '02',
    title: 'Sign In & Submit Registration',
    detail:
      'Authenticate with the Team Lead Google account, fill team & domain details, and upload compressed receipt and member ID proofs directly on this page.',
  },
  {
    num: '03',
    title: 'Dual Independent Verification',
    detail:
      'Sri Vijay Vidyalaya College verifies your UTR & ₹250/head fee, while Axiom Secure Crafts screens your domain submission.',
  },
  {
    num: '04',
    title: 'Sequential Team ID Issuance',
    detail:
      `Once both checks are approved within the ${PARTICIPANT_CAP}-participant cap, your sequential Team ID (${EVENT_CONFIG.registration.sampleTeamId}) lights up here in real time.`,
  },
];

const EMPTY_MEMBER = (): TeamMemberInput => ({
  name: '',
  college: '',
  collegeId: '',
  email: '',
});

const YEAR_OPTIONS = ['I Year', 'II Year', 'III Year', 'IV Year', 'PG I Year', 'PG II Year'];

export function RegisterPage() {
  usePageTitle('Register');
  const { settings, slotsRemaining, loaded: settingsLoaded } = usePublicSettings();

  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [myTeam, setMyTeam] = useState<TeamRecord | null>(null);
  const [teamLoading, setTeamLoading] = useState(false);

  // Registration Form State
  const [teamName, setTeamName] = useState('');
  const [theme, setTheme] = useState<ThemeName>('FinTech');
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadCollege, setLeadCollege] = useState('');
  const [leadDepartment, setLeadDepartment] = useState('');
  const [leadYear, setLeadYear] = useState('III Year');
  const [leadCollegeId, setLeadCollegeId] = useState('');
  const [members, setMembers] = useState<TeamMemberInput[]>([EMPTY_MEMBER()]);
  const [abstract, setAbstract] = useState('');
  const [utrRaw, setUtrRaw] = useState('');
  const [declEligibility, setDeclEligibility] = useState(false);
  const [declRules, setDeclRules] = useState(false);
  const [declPayment, setDeclPayment] = useState(false);

  // Proof Image State
  const [receiptProof, setReceiptProof] = useState<CompressedProofImage | null>(null);
  const [memberIdProofs, setMemberIdProofs] = useState<(CompressedProofImage | null)[]>([null, null]);
  const [compressingKey, setCompressingKey] = useState<string | null>(null);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      if (u?.displayName && !leadName) {
        setLeadName(u.displayName);
      }
    });
    return unsub;
  }, [leadName]);

  useEffect(() => {
    if (!authReady || !user) {
      setMyTeam(null);
      setTeamLoading(false);
      return;
    }
    setTeamLoading(true);
    const unsub = subscribeMyTeam(
      user.uid,
      (team) => {
        setMyTeam(team);
        setTeamLoading(false);
      },
      (err) => {
        setSubmitError(err.message);
        setTeamLoading(false);
      }
    );
    return unsub;
  }, [authReady, user]);

  const totalMembers = 1 + members.length;
  const computedFee = totalMembers * (settings.feePerHead || FEE_PER_HEAD);
  const registrationClosed =
    settingsLoaded && (!settings.registrationOpen || slotsRemaining < TEAM_MIN);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Google Sign-In failed. Ensure pop-ups are allowed and try again.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setMyTeam(null);
    setSubmitError(null);
  };

  const handleAddMember = () => {
    if (totalMembers >= TEAM_MAX) return;
    setMembers((prev) => [...prev, EMPTY_MEMBER()]);
    setMemberIdProofs((prev) => [...prev, null]);
  };

  const handleRemoveMember = (index: number) => {
    if (totalMembers <= TEAM_MIN) return;
    setMembers((prev) => prev.filter((_, i) => i !== index));
    setMemberIdProofs((prev) => prev.filter((_, i) => i !== index + 1));
  };

  const handleMemberChange = (
    index: number,
    field: keyof TeamMemberInput,
    value: string
  ) => {
    setMembers((prev) => prev.map((m, i) => (i === index ? { ...m, [field]: value } : m)));
  };

  const handleReceiptUpload = async (file: File | undefined) => {
    if (!file) return;
    setSubmitError(null);
    setCompressingKey('receipt');
    try {
      const compressed = await compressImageToJpeg(file);
      setReceiptProof(compressed);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to process receipt image.');
    } finally {
      setCompressingKey(null);
    }
  };

  const handleIdProofUpload = async (memberSlotIndex: number, file: File | undefined) => {
    if (!file) return;
    setSubmitError(null);
    setCompressingKey(`id-${memberSlotIndex}`);
    try {
      const compressed = await compressImageToJpeg(file);
      setMemberIdProofs((prev) => {
        const next = [...prev];
        next[memberSlotIndex] = compressed;
        return next;
      });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to process college ID image.');
    } finally {
      setCompressingKey(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email) return;
    setSubmitError(null);

    const declarationsAccepted = declEligibility && declRules && declPayment;
    const validation = validateTeamRegistrationInput({
      teamName,
      theme,
      leadName,
      leadEmail: user.email,
      leadPhone,
      leadCollege,
      leadDepartment,
      leadYear,
      leadCollegeId,
      members,
      abstract,
      utrRaw,
      declarationsAccepted,
    });

    if (!validation.valid) {
      setSubmitError(validation.error ?? 'Please correct the highlighted details.');
      return;
    }

    if (!receiptProof) {
      setSubmitError('Please upload your payment receipt image (compressed automatically to JPEG).');
      return;
    }

    for (let i = 0; i < totalMembers; i += 1) {
      if (!memberIdProofs[i]) {
        setSubmitError(
          `Please upload the college ID card proof for ${
            i === 0 ? 'Team Lead' : `Member ${i + 1}`
          }.`
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const created = await registerTeamTransaction({
        uid: user.uid,
        leadEmail: user.email,
        input: {
          teamName,
          theme,
          leadName,
          leadEmail: user.email,
          leadPhone,
          leadCollege,
          leadDepartment,
          leadYear,
          leadCollegeId,
          members,
          abstract,
          utrRaw,
          declarationsAccepted,
        },
        receiptProof,
        memberIdProofs: memberIdProofs as CompressedProofImage[],
      });
      setMyTeam(created);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Registration submission failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-bg)]/95">
        <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
                OFFICIAL TEAM REGISTRATION
              </p>
              <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-[var(--zh-text)] sm:text-5xl">
                Register your team for Zero Hour Hackathon 2027.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--zh-text-muted)]">
                Women students only · 2–4 members per team · ₹250 per head registration fee · 08
                January 2027.
              </p>
            </div>

            <div className="lg:col-span-4 border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-6">
              <p className="font-mono text-[11px] tracking-[0.12em] text-[var(--zh-accent-bright)]">
                LIVE CAPACITY &amp; FEE CALCULATOR
              </p>
              <p className="mt-2 font-mono text-sm font-semibold text-[var(--zh-text)] tabular-nums">
                Slots remaining: {slotsRemaining} of {settings.capacity} participants
              </p>
              <div className="mt-3 h-1.5 w-full bg-[var(--zh-bg)] border border-[var(--zh-hairline)]">
                <div
                  className="h-full bg-[var(--zh-accent)] transition-all duration-300"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        (settings.participantsRegistered / Math.max(1, settings.capacity)) * 100
                      )
                    )}%`,
                  }}
                />
              </div>
              <p className="mt-3 font-mono text-xs text-[var(--zh-text-muted)] tabular-nums">
                {totalMembers} members × ₹{FEE_PER_HEAD} ={' '}
                <span className="font-semibold text-[var(--zh-text)]">₹{computedFee}</span>
              </p>
            </div>
          </div>

          {/* Google Account Sign-In Notice */}
          <div className="mt-8 flex items-start gap-3 border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-5 text-sm text-[var(--zh-text-muted)]">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--zh-accent-bright)]"
              aria-hidden="true"
            />
            <p>
              <span className="font-semibold text-[var(--zh-text)]">Google Sign-In Notice: </span>
              {EVENT_CONFIG.registration.googleSignInNotice}
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Registration & Live My Registration Tracker */}
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-bg)]">
        <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8">
          {!authReady ? (
            <div className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-12 text-center font-mono text-xs text-[var(--zh-text-muted)]">
              Checking Google authentication session...
            </div>
          ) : !user ? (
            <div className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-8 sm:p-12">
              <div className="max-w-2xl">
                <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
                  STEP 01 · TEAM LEAD AUTHENTICATION
                </p>
                <h2 className="mt-3 font-display text-2xl font-bold text-[var(--zh-text)] sm:text-3xl">
                  Sign in with Google to submit or track your registration.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--zh-text-muted)]">
                  One registration is bound to your verified Google account. After submitting,
                  return to this page anytime with the same Google account to monitor real-time
                  payment approval, screening status, and your sequential Team ID (
                  {EVENT_CONFIG.registration.sampleTeamId}).
                </p>

                {authError && (
                  <div
                    role="alert"
                    className="mt-5 border border-[#DC2626] bg-[#1D0B10] px-4 py-3 text-xs text-white"
                  >
                    {authError}
                  </div>
                )}

                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void handleGoogleSignIn()}
                  className="zh-btn-primary mt-6 inline-flex items-center gap-2.5 px-7 py-4 text-sm font-semibold disabled:opacity-50"
                >
                  <span>{signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : teamLoading ? (
            <div className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-12 text-center font-mono text-xs text-[var(--zh-text-muted)]">
              Loading your registration status...
            </div>
          ) : myTeam ? (
            /* Live 4-Step My Registration Status Panel */
            <div className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-7 sm:p-10 space-y-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--zh-hairline)] pb-6">
                <div>
                  <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
                    MY REGISTRATION · LIVE TRACKER
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-bold text-[var(--zh-text)] sm:text-3xl">
                    {myTeam.teamName}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-[var(--zh-text-muted)] tabular-nums">
                    Ref: {myTeam.submissionRef} · Theme: {myTeam.theme} · {myTeam.memberCount}{' '}
                    members (₹{myTeam.paymentAmount}) · UTR {myTeam.utrNormalized}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {myTeam.teamId && (
                    <div className="border border-[var(--zh-accent-bright)] bg-[var(--zh-accent-tint)] px-4 py-2 font-mono text-sm font-bold text-[var(--zh-text)] tabular-nums">
                      TEAM ID: {myTeam.teamId}
                    </div>
                  )}
                  {myTeam.isFinalist && (
                    <div className="border border-[var(--zh-gold)] bg-[var(--zh-bg)] px-4 py-2 font-mono text-xs font-semibold text-[var(--zh-gold-bright)]">
                      FINAL ROUND SHORTLIST (TOP 20)
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="inline-flex items-center gap-1.5 border border-[var(--zh-hairline)] px-3.5 py-2 text-xs text-[var(--zh-text-muted)] hover:border-[var(--zh-accent-bright)] hover:text-[var(--zh-text)]"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sign Out ({user.email})</span>
                  </button>
                </div>
              </div>

              {/* Alerts for Hold / Duplicate UTR / Rejected */}
              {(myTeam.duplicateUtr ||
                myTeam.paymentStatus === 'Rejected' ||
                myTeam.staffStatus === 'Rejected' ||
                myTeam.staffStatus === 'Hold') && (
                <div
                  role="alert"
                  className="border border-[#DC2626] bg-[#1C0A12] p-5 text-sm text-white space-y-1.5"
                >
                  <p className="font-mono text-xs font-bold flex items-center gap-2 text-[#FCA5A5]">
                    <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {myTeam.duplicateUtr
                        ? 'ACTION REQUIRED: DUPLICATE UTR FLAGGED'
                        : `VERIFICATION STATUS: ${
                            myTeam.paymentStatus === 'Rejected'
                              ? 'PAYMENT REJECTED'
                              : myTeam.staffStatus.toUpperCase()
                          }`}
                    </span>
                  </p>
                  <p className="text-xs leading-relaxed text-neutral-200">
                    {myTeam.paymentRejectionReason ||
                      myTeam.rejectionReason ||
                      `Your submission requires organiser verification. Contact ${EVENT_CONFIG.contacts.email} with your submission reference (${myTeam.submissionRef}).`}
                  </p>
                </div>
              )}

              {/* 4-Step Verification Timeline */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    step: '01',
                    title: 'Submitted',
                    status: 'Completed',
                    state: 'done' as const,
                    detail: `Received with ${myTeam.memberCount} member IDs & receipt.`,
                  },
                  {
                    step: '02',
                    title: 'Payment Verified',
                    status: myTeam.paymentStatus,
                    state:
                      myTeam.paymentStatus === 'Approved'
                        ? ('done' as const)
                        : myTeam.paymentStatus === 'Pending'
                          ? ('pending' as const)
                          : ('alert' as const),
                    detail: `Sri Vijay Vidyalaya College verification of ₹${myTeam.paymentAmount} (${myTeam.utrNormalized}).`,
                  },
                  {
                    step: '03',
                    title: 'Screening Approved',
                    status: myTeam.staffStatus,
                    state:
                      myTeam.staffStatus === 'Approved'
                        ? ('done' as const)
                        : myTeam.staffStatus === 'Pending'
                          ? ('pending' as const)
                          : ('alert' as const),
                    detail: 'Axiom Secure Crafts technical & team verification.',
                  },
                  {
                    step: '04',
                    title: 'Team ID Issued',
                    status: myTeam.teamId ?? 'Awaiting Dual Approval',
                    state: myTeam.teamId ? ('done' as const) : ('pending' as const),
                    detail: myTeam.teamId
                      ? `Present Team ID ${myTeam.teamId} at on-site reporting.`
                      : 'Sequential ID issued once both checks pass.',
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className={`border p-5 ${
                      item.state === 'done'
                        ? 'border-[#16A34A] bg-[#0B1C14]'
                        : item.state === 'alert'
                          ? 'border-[#DC2626] bg-[#1C0A12]'
                          : 'border-[var(--zh-hairline)] bg-[var(--zh-bg)]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="text-[var(--zh-text-muted)]">STEP {item.step}</span>
                      {item.state === 'done' ? (
                        <Check className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                      ) : item.state === 'alert' ? (
                        <AlertTriangle className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
                      ) : (
                        <Clock className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                      )}
                    </div>
                    <h3 className="mt-3 font-display text-base font-bold text-[var(--zh-text)]">
                      {item.title}
                    </h3>
                    <p
                      className={`mt-1 font-mono text-xs font-semibold ${
                        item.state === 'done'
                          ? 'text-[#4ADE80]'
                          : item.state === 'alert'
                            ? 'text-[#FCA5A5]'
                            : 'text-[#FBBF24]'
                      }`}
                    >
                      {item.status}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--zh-text-muted)]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>

              {/* Team Roster Readout */}
              <div className="border-t border-[var(--zh-hairline)] pt-6">
                <p className="font-mono text-xs text-[var(--zh-accent-bright)]">
                  REGISTERED TEAM ROSTER ({myTeam.memberCount} PARTICIPANTS)
                </p>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="border border-[var(--zh-hairline)] bg-[var(--zh-bg)] p-4 text-xs">
                    <p className="font-mono text-[10px] text-[var(--zh-accent-bright)]">
                      TEAM LEAD
                    </p>
                    <p className="mt-1 font-semibold text-[var(--zh-text)]">{myTeam.leadName}</p>
                    <p className="text-[var(--zh-text-muted)]">{myTeam.leadCollege}</p>
                    <p className="mt-1 font-mono text-[11px] text-[var(--zh-text-muted)]">
                      ID: {myTeam.leadCollegeId}
                    </p>
                  </div>
                  {myTeam.members.map((m, idx) => (
                    <div
                      key={`${m.email}-${idx}`}
                      className="border border-[var(--zh-hairline)] bg-[var(--zh-bg)] p-4 text-xs"
                    >
                      <p className="font-mono text-[10px] text-[var(--zh-text-muted)]">
                        MEMBER 0{idx + 2}
                      </p>
                      <p className="mt-1 font-semibold text-[var(--zh-text)]">{m.name}</p>
                      <p className="text-[var(--zh-text-muted)]">{m.college}</p>
                      <p className="mt-1 font-mono text-[11px] text-[var(--zh-text-muted)]">
                        ID: {m.collegeId}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : registrationClosed ? (
            <div className="border border-[#DC2626] bg-[#1C0A12] p-8 text-white">
              <p className="font-mono text-xs text-[#FCA5A5]">CAPACITY / WINDOW CLOSED</p>
              <h2 className="mt-2 font-display text-2xl font-bold">
                Registrations are currently closed ({slotsRemaining} of {settings.capacity} slots
                remaining).
              </h2>
              <p className="mt-3 text-sm text-neutral-300">
                Contact{' '}
                <a
                  href={`mailto:${EVENT_CONFIG.contacts.email}`}
                  className="underline text-white"
                >
                  {EVENT_CONFIG.contacts.email}
                </a>{' '}
                for official enquiries.
              </p>
            </div>
          ) : (
            /* Full In-App Team Registration Form */
            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-6 sm:p-10 space-y-10"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--zh-hairline)] pb-6">
                <div>
                  <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
                    SIGNED IN AS {user.email}
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl font-bold text-[var(--zh-text)]">
                    Team Registration &amp; Proof Submission
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="inline-flex items-center gap-1.5 border border-[var(--zh-hairline)] px-3.5 py-2 text-xs text-[var(--zh-text-muted)] hover:border-[var(--zh-accent-bright)] hover:text-[var(--zh-text)]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Switch Account</span>
                </button>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="border border-[#DC2626] bg-[#1C0A12] px-4 py-3 text-xs text-white"
                >
                  {submitError}
                </div>
              )}

              {/* Section 1: Team Identity & Theme */}
              <div className="space-y-5">
                <p className="font-mono text-xs text-[var(--zh-accent-bright)]">
                  01 · TEAM &amp; THEME SELECTION
                </p>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label htmlFor="reg-team-name" className="block font-mono text-xs text-[var(--zh-text-muted)]">
                      TEAM NAME *
                    </label>
                    <input
                      id="reg-team-name"
                      type="text"
                      required
                      maxLength={80}
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="e.g., Aegis Grid"
                      className="mt-2 w-full border border-[var(--zh-hairline)] bg-[var(--zh-bg)] px-4 py-3 text-sm text-[var(--zh-text)] focus:border-[var(--zh-accent-bright)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-theme" className="block font-mono text-xs text-[var(--zh-text-muted)]">
                      COMPETITION THEME *
                    </label>
                    <select
                      id="reg-theme"
                      value={theme}
                      onChange={(e) => setTheme(e.target.value as ThemeName)}
                      className="mt-2 w-full border border-[var(--zh-hairline)] bg-[var(--zh-bg)] px-4 py-3 text-sm text-[var(--zh-text)] focus:border-[var(--zh-accent-bright)] focus:outline-none"
                    >
                      {THEMES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="reg-abstract" className="font-mono text-xs text-[var(--zh-text-muted)]">
                      DOMAIN IDEA / ABSTRACT (OPTIONAL, MAX 500 CHARS)
                    </label>
                    <span className="font-mono text-[11px] text-[var(--zh-text-muted)] tabular-nums">
                      {abstract.length} / 500
                    </span>
                  </div>
                  <textarea
                    id="reg-abstract"
                    rows={3}
                    maxLength={500}
                    value={abstract}
                    onChange={(e) => setAbstract(e.target.value)}
                    placeholder="Briefly summarise your domain focus or engineering reliability approach..."
                    className="mt-2 w-full border border-[var(--zh-hairline)] bg-[var(--zh-bg)] p-3.5 text-sm text-[var(--zh-text)] focus:border-[var(--zh-accent-bright)] focus:outline-none"
                  />
                </div>
              </div>

              {/* Section 2: Team Lead Details */}
              <div className="border-t border-[var(--zh-hairline)] pt-8 space-y-5">
                <p className="font-mono text-xs text-[var(--zh-accent-bright)]">
                  02 · TEAM LEAD DETAILS (MEMBER 01 · WOMAN STUDENT)
                </p>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <div>
                    <label htmlFor="lead-name" className="block font-mono text-xs text-[var(--zh-text-muted)]">
                      FULL NAME *
                    </label>
                    <input
                      id="lead-name"
                      type="text"
                      required
                      maxLength={80}
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      className="mt-2 w-full border border-[var(--zh-hairline)] bg-[var(--zh-bg)] px-4 py-3 text-sm text-[var(--zh-text)] focus:border-[var(--zh-accent-bright)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="lead-phone" className="block font-mono text-xs text-[var(--zh-text-muted)]">
                      10-DIGIT MOBILE NUMBER *
                    </label>
                    <input
                      id="lead-phone"
                      type="tel"
                      required
                      inputMode="numeric"
                      maxLength={10}
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="9876543210"
                      className="mt-2 w-full border border-[var(--zh-hairline)] bg-[var(--zh-bg)] px-4 py-3 font-mono text-sm text-[var(--zh-text)] tabular-nums focus:border-[var(--zh-accent-bright)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="lead-email" className="block font-mono text-xs text-[var(--zh-text-muted)]">
                      VERIFIED GOOGLE EMAIL
                    </label>
                    <input
                      id="lead-email"
                      type="email"
                      readOnly
                      value={user.email ?? ''}
                      className="mt-2 w-full border border-[var(--zh-hairline)] bg-[var(--zh-surface-elevated)] px-4 py-3 font-mono text-xs text-[var(--zh-text-muted)]"
                    />
                  </div>
                  <div>
                    <label htmlFor="lead-college" className="block font-mono text-xs text-[var(--zh-text-muted)]">
                      COLLEGE / INSTITUTION *
                    </label>
                    <input
                      id="lead-college"
                      type="text"
                      required
                      maxLength={120}
                      value={leadCollege}
                      onChange={(e) => setLeadCollege(e.target.value)}
                      placeholder="e.g., Sri Vijay Vidyalaya College of Arts and Science"
                      className="mt-2 w-full border border-[var(--zh-hairline)] bg-[var(--zh-bg)] px-4 py-3 text-sm text-[var(--zh-text)] focus:border-[var(--zh-accent-bright)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="lead-dept" className="block font-mono text-xs text-[var(--zh-text-muted)]">
                      DEPARTMENT *
                    </label>
                    <input
                      id="lead-dept"
                      type="text"
                      required
                      maxLength={80}
                      value={leadDepartment}
                      onChange={(e) => setLeadDepartment(e.target.value)}
                      placeholder="e.g., B.Sc Computer Science"
                      className="mt-2 w-full border border-[var(--zh-hairline)] bg-[var(--zh-bg)] px-4 py-3 text-sm text-[var(--zh-text)] focus:border-[var(--zh-accent-bright)] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="lead-year" className="block font-mono text-xs text-[var(--zh-text-muted)]">
                        YEAR *
                      </label>
                      <select
                        id="lead-year"
                        value={leadYear}
                        onChange={(e) => setLeadYear(e.target.value)}
                        className="mt-2 w-full border border-[var(--zh-hairline)] bg-[var(--zh-bg)] px-3 py-3 text-sm text-[var(--zh-text)] focus:border-[var(--zh-accent-bright)] focus:outline-none"
                      >
                        {YEAR_OPTIONS.map((yr) => (
                          <option key={yr} value={yr}>
                            {yr}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="lead-id" className="block font-mono text-xs text-[var(--zh-text-muted)]">
                        COLLEGE ID NO. *
                      </label>
                      <input
                        id="lead-id"
                        type="text"
                        required
                        maxLength={40}
                        value={leadCollegeId}
                        onChange={(e) => setLeadCollegeId(e.target.value)}
                        placeholder="SVV24CS01"
                        className="mt-2 w-full border border-[var(--zh-hairline)] bg-[var(--zh-bg)] px-3 py-3 font-mono text-sm text-[var(--zh-text)] focus:border-[var(--zh-accent-bright)] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3: Additional Members (1–3) */}
              <div className="border-t border-[var(--zh-hairline)] pt-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs text-[var(--zh-accent-bright)]">
                      03 · TEAM MEMBERS ({totalMembers} OF {TEAM_MAX} MAX)
                    </p>
                    <p className="mt-1 text-xs text-[var(--zh-text-muted)]">
                      Every additional member adds ₹{FEE_PER_HEAD} to the team fee.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={totalMembers >= TEAM_MAX}
                    onClick={handleAddMember}
                    className="inline-flex items-center gap-1.5 border border-[var(--zh-hairline)] bg-[var(--zh-bg)] px-4 py-2 text-xs font-semibold text-[var(--zh-text)] hover:border-[var(--zh-accent-bright)] disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Member ({totalMembers}/{TEAM_MAX})</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {members.map((member, idx) => (
                    <div
                      key={idx}
                      className="border border-[var(--zh-hairline)] bg-[var(--zh-bg)] p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-mono text-xs font-semibold text-[var(--zh-text)]">
                          MEMBER 0{idx + 2}
                        </p>
                        {totalMembers > TEAM_MIN && (
                          <button
                            type="button"
                            onClick={() => handleRemoveMember(idx)}
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-neutral-400 hover:text-[#FCA5A5]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                        <input
                          type="text"
                          required
                          maxLength={80}
                          aria-label={`Member ${idx + 2} full name`}
                          value={member.name}
                          onChange={(e) => handleMemberChange(idx, 'name', e.target.value)}
                          placeholder="Full Name *"
                          className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] px-3.5 py-2.5 text-sm text-[var(--zh-text)] focus:border-[var(--zh-accent-bright)] focus:outline-none"
                        />
                        <input
                          type="text"
                          required
                          maxLength={120}
                          aria-label={`Member ${idx + 2} college`}
                          value={member.college}
                          onChange={(e) => handleMemberChange(idx, 'college', e.target.value)}
                          placeholder="College Name *"
                          className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] px-3.5 py-2.5 text-sm text-[var(--zh-text)] focus:border-[var(--zh-accent-bright)] focus:outline-none"
                        />
                        <input
                          type="text"
                          required
                          maxLength={40}
                          aria-label={`Member ${idx + 2} college ID`}
                          value={member.collegeId}
                          onChange={(e) => handleMemberChange(idx, 'collegeId', e.target.value)}
                          placeholder="College ID No. *"
                          className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] px-3.5 py-2.5 font-mono text-sm text-[var(--zh-text)] focus:border-[var(--zh-accent-bright)] focus:outline-none"
                        />
                        <input
                          type="email"
                          required
                          maxLength={160}
                          aria-label={`Member ${idx + 2} email`}
                          value={member.email}
                          onChange={(e) => handleMemberChange(idx, 'email', e.target.value)}
                          placeholder="Email Address *"
                          className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] px-3.5 py-2.5 text-sm text-[var(--zh-text)] focus:border-[var(--zh-accent-bright)] focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 4: Payment & Proofs */}
              <div className="border-t border-[var(--zh-hairline)] pt-8 space-y-6">
                <p className="font-mono text-xs text-[var(--zh-accent-bright)]">
                  04 · FEE PAYMENT &amp; PROOF UPLOADS (COMPRESSED TO ≤150 KB JPEG)
                </p>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label htmlFor="reg-utr" className="block font-mono text-xs text-[var(--zh-text-muted)]">
                      PAYMENT UTR / TRANSACTION REFERENCE (12–22 CHARS) *
                    </label>
                    <input
                      id="reg-utr"
                      type="text"
                      required
                      maxLength={32}
                      value={utrRaw}
                      onChange={(e) => setUtrRaw(e.target.value)}
                      placeholder="e.g., UTR420918273611"
                      className="mt-2 w-full border border-[var(--zh-hairline)] bg-[var(--zh-bg)] px-4 py-3 font-mono text-sm uppercase text-[var(--zh-text)] focus:border-[var(--zh-accent-bright)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-amount" className="block font-mono text-xs text-[var(--zh-text-muted)]">
                      CALCULATED FEE AMOUNT (READ-ONLY)
                    </label>
                    <input
                      id="reg-amount"
                      type="text"
                      readOnly
                      value={`₹${computedFee} (${totalMembers} members × ₹${FEE_PER_HEAD})`}
                      className="mt-2 w-full border border-[var(--zh-hairline)] bg-[var(--zh-surface-elevated)] px-4 py-3 font-mono text-sm font-semibold text-[var(--zh-accent-bright)] tabular-nums"
                    />
                  </div>
                </div>

                {/* Upload Grid: 1 Receipt + 1 ID per Member */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {/* Payment Receipt Upload */}
                  <div className="border border-[var(--zh-hairline)] bg-[var(--zh-bg)] p-4 flex flex-col justify-between gap-3">
                    <div>
                      <p className="font-mono text-[11px] text-[var(--zh-accent-bright)]">
                        PAYMENT RECEIPT IMAGE *
                      </p>
                      <p className="mt-1 text-xs text-[var(--zh-text-muted)]">
                        Upload UPI / bank screenshot showing UTR &amp; ₹{computedFee}.
                      </p>
                    </div>
                    {receiptProof && (
                      <div className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-2">
                        <img
                          src={receiptProof.dataUrl}
                          alt="Compressed payment receipt preview"
                          className="h-24 w-full object-cover"
                        />
                        <p className="mt-1.5 flex items-center gap-1 font-mono text-[10px] text-[#4ADE80]">
                          <FileCheck2 className="h-3 w-3" aria-hidden="true" />
                          <span>JPEG · {(receiptProof.byteSize / 1024).toFixed(1)} KB</span>
                        </p>
                      </div>
                    )}
                    <label className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[var(--zh-hairline)] bg-[var(--zh-surface)] px-3.5 py-2.5 text-xs font-medium text-[var(--zh-text)] hover:border-[var(--zh-accent-bright)]">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {compressingKey === 'receipt'
                          ? 'Compressing...'
                          : receiptProof
                            ? 'Replace Receipt'
                            : 'Select Receipt Image'}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => void handleReceiptUpload(e.target.files?.[0])}
                      />
                    </label>
                  </div>

                  {/* Per-Member College ID Proofs */}
                  {Array.from({ length: totalMembers }).map((_, slotIdx) => {
                    const label =
                      slotIdx === 0
                        ? `LEAD ID PROOF (${leadName || 'Member 01'})`
                        : `MEMBER 0${slotIdx + 1} ID PROOF (${members[slotIdx - 1]?.name || 'College ID'})`;
                    const proof = memberIdProofs[slotIdx];
                    return (
                      <div
                        key={slotIdx}
                        className="border border-[var(--zh-hairline)] bg-[var(--zh-bg)] p-4 flex flex-col justify-between gap-3"
                      >
                        <div>
                          <p className="font-mono text-[11px] text-[var(--zh-text)]">{label} *</p>
                          <p className="mt-1 text-xs text-[var(--zh-text-muted)]">
                            Clear photo of valid college ID card.
                          </p>
                        </div>
                        {proof && (
                          <div className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-2">
                            <img
                              src={proof.dataUrl}
                              alt={`Compressed college ID proof ${slotIdx + 1}`}
                              className="h-24 w-full object-cover"
                            />
                            <p className="mt-1.5 flex items-center gap-1 font-mono text-[10px] text-[#4ADE80]">
                              <FileCheck2 className="h-3 w-3" aria-hidden="true" />
                              <span>JPEG · {(proof.byteSize / 1024).toFixed(1)} KB</span>
                            </p>
                          </div>
                        )}
                        <label className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[var(--zh-hairline)] bg-[var(--zh-surface)] px-3.5 py-2.5 text-xs font-medium text-[var(--zh-text)] hover:border-[var(--zh-accent-bright)]">
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {compressingKey === `id-${slotIdx}`
                              ? 'Compressing...'
                              : proof
                                ? 'Replace ID Image'
                                : 'Select College ID'}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            onChange={(e) => void handleIdProofUpload(slotIdx, e.target.files?.[0])}
                          />
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 5: Declarations & Submit */}
              <div className="border-t border-[var(--zh-hairline)] pt-8 space-y-4">
                <p className="font-mono text-xs text-[var(--zh-accent-bright)]">
                  05 · MANDATORY DECLARATIONS
                </p>
                <div className="space-y-3 text-xs text-[var(--zh-text-muted)]">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={declEligibility}
                      onChange={(e) => setDeclEligibility(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[var(--zh-accent)]"
                    />
                    <span>
                      All {totalMembers} members are currently enrolled women students with genuine
                      college IDs.
                    </span>
                  </label>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={declRules}
                      onChange={(e) => setDeclRules(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[var(--zh-accent)]"
                    />
                    <span>
                      We accept the official rules, Code of Conduct, AI disclosure rules (Stages
                      01–02), and strict no-AI rule for Stage 03 Final Round Brainstorm.
                    </span>
                  </label>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={declPayment}
                      onChange={(e) => setDeclPayment(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[var(--zh-accent)]"
                    />
                    <span>
                      We confirm our ₹{computedFee} payment UTR is authentic and unique (duplicate
                      UTRs automatically place involved teams on Hold).
                    </span>
                  </label>
                </div>

                <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
                  <p className="font-mono text-xs text-[var(--zh-text-muted)]">
                    Total Payable Fee: <strong className="text-[var(--zh-text)]">₹{computedFee}</strong>
                  </p>
                  <button
                    type="submit"
                    disabled={submitting || compressingKey !== null}
                    className="zh-btn-primary inline-flex items-center gap-2 px-8 py-4 text-sm font-semibold disabled:opacity-50"
                  >
                    <span>
                      {submitting
                        ? 'Submitting Atomic Registration...'
                        : 'Submit Official Registration'}
                    </span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Pre-Submission Checklist */}
      <section className="border-b border-[var(--zh-chalk-border)] bg-[var(--zh-chalk)] text-[var(--zh-chalk-ink)]">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8">
          <p className="font-mono text-xs text-[var(--zh-accent)]">01. PRE-SUBMISSION CHECKLIST</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">
            Required eligibility, submission details, and payment evidence.
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-px bg-[var(--zh-chalk-border)] border border-[var(--zh-chalk-border)] md:grid-cols-2 lg:grid-cols-3">
            <div className="bg-[var(--zh-chalk-surface)] p-7">
              <p className="font-mono text-xs text-[var(--zh-chalk-muted)]">
                ELIGIBILITY &amp; TEAM SIZE
              </p>
              <h3 className="mt-2 font-display text-lg font-bold">
                {EVENT_CONFIG.participation.eligibility}
              </h3>
              <ul className="mt-4 space-y-2 text-sm text-[var(--zh-chalk-muted)]">
                <li>Team size: {EVENT_CONFIG.participation.teamSizeLabel} (minimum 2, maximum 4)</li>
                <li>One registration per team lead Google account</li>
                <li>
                  Maximum capacity: {EVENT_CONFIG.participation.maxParticipantsLabel} (counted by
                  individual members)
                </li>
              </ul>
            </div>

            <div className="bg-[var(--zh-chalk-surface)] p-7">
              <p className="font-mono text-xs text-[var(--zh-chalk-muted)]">
                DOMAIN &amp; TEAM DETAILS
              </p>
              <h3 className="mt-2 font-display text-lg font-bold">
                1 of 5 Themes + Member IDs
              </h3>
              <ul className="mt-4 space-y-2 text-sm text-[var(--zh-chalk-muted)]">
                <li>Select FinTech, Cybersecurity, EduTech, HealthTech, or AgriTech</li>
                <li>Optional domain idea abstract (up to 500 characters)</li>
                <li>College ID card image uploaded for every team member</li>
                <li>Honest disclosure of AI usage on event day</li>
              </ul>
            </div>

            <div className="bg-[var(--zh-chalk-surface)] p-7 md:col-span-2 lg:col-span-1">
              <p className="font-mono text-xs text-[var(--zh-chalk-muted)]">
                FEE &amp; PAYMENT EVIDENCE
              </p>
              <h3 className="mt-2 font-display text-lg font-bold">
                {EVENT_CONFIG.participation.registrationFee}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[var(--zh-chalk-muted)]">
                Fee scales automatically with team size: ₹500 for 2 members, ₹750 for 3 members, or
                ₹1,000 for 4 members. Upload your UTR and payment screenshot for College
                reconciliation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Registration & Verification Pipeline */}
      <section className="bg-[var(--zh-bg)] text-[var(--zh-text)]">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8">
          <p className="font-mono text-xs text-[var(--zh-accent-bright)]">
            02. VERIFICATION PROCESS
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">
            What happens after you submit.
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step) => (
              <div
                key={step.num}
                className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-6"
              >
                <p className="font-display text-3xl font-bold text-[var(--zh-text)] tabular-nums">
                  {step.num}
                </p>
                <h3 className="mt-4 font-display text-base font-semibold text-[var(--zh-text)]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--zh-text-muted)]">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs text-[var(--zh-text-muted)]">
                DUAL-VERIFICATION CONFIRMATION POLICY
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--zh-text-muted)]">
                {EVENT_CONFIG.registration.confirmationPolicy}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/faq"
                className="inline-flex items-center gap-2 border border-[var(--zh-hairline)] px-6 py-3.5 text-sm font-medium text-[var(--zh-text)] hover:border-[var(--zh-accent-bright)] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Read Registration FAQ</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
