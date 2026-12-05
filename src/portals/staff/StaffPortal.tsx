import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  Calendar,
  Check,
  Database,
  Download,
  ExternalLink,
  FileText,
  History,
  LogOut,
  Mail,
  PauseCircle,
  Search,
  Shield,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  FEE_PER_HEAD,
  FINALISTS,
  OWNER_EMAIL,
  PARTICIPANT_CAP,
  THEMES,
} from '@/src/config';
import { EVENT_CONFIG } from '@/src/content/event';
import { DEFAULT_MILESTONES } from '@/src/hooks/usePublicSettings';
import { usePageTitle } from '@/src/hooks/usePageTitle';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase/client';
import {
  buildMailtoHref,
  deleteDemoData,
  deletePortalRole,
  fetchPortalRoles,
  fetchRecentAuditLogs,
  fetchTeamProofs,
  loadDemoData,
  markEmailDispatched,
  saveScheduleMilestones,
  setRegistrationOpenState,
  staffApproveTeam,
  staffRejectOrHoldTeam,
  staffToggleFinalist,
  upsertPortalRole,
} from '@/src/lib/firebase/portalApi';
import type {
  AuditLogRecord,
  EmailQueueRecord,
  EventCounters,
  PortalRole,
  ProofRecord,
  PublicSettings,
  RoleRecord,
  ScheduleMilestone,
  TeamRecord,
} from '@/src/lib/firebase/types';
import { PortalAuthGate } from '@/src/portals/shared/PortalAuthGate';
import {
  EmailQueueBadge,
  FinalistBadge,
  PaymentStatusBadge,
  StaffStatusBadge,
} from '@/src/portals/shared/PortalBadge';

type StaffTab = 'teams' | 'emails' | 'schedule' | 'audit' | 'access';

const PAGE_SIZE = 50;

function formatTs(ts: unknown): string {
  if (!ts) return '—';
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate().toLocaleString();
  }
  return String(ts);
}

function escapeCsvCell(val: unknown): string {
  const s = String(val ?? '');
  return `"${s.replace(/"/g, '""')}"`;
}

export function StaffPortalPage() {
  usePageTitle('Staff Portal');
  return (
    <PortalAuthGate
      portalArea="staff"
      portalTitle="ASC Staff Portal"
      portalSubtitle="Axiom Secure Crafts — Team Screening, Sequential Team ID Issuance & Governance"
    >
      {({ actorEmail, role, onSignOut }) => (
        <StaffWorkspace actorEmail={actorEmail} role={role} onSignOut={onSignOut} />
      )}
    </PortalAuthGate>
  );
}

function StaffWorkspace({
  actorEmail,
  role,
  onSignOut,
}: {
  actorEmail: string;
  role: PortalRole;
  onSignOut: () => Promise<void>;
}) {
  const isAdmin = role === 'admin';
  const [activeTab, setActiveTab] = useState<StaffTab>('teams');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const [teams, setTeams] = useState<TeamRecord[]>([]);
  const [emails, setEmails] = useState<EmailQueueRecord[]>([]);
  const [publicSettings, setPublicSettings] = useState<PublicSettings>({
    participantsRegistered: 0,
    registrationOpen: true,
    capacity: PARTICIPANT_CAP,
    feePerHead: FEE_PER_HEAD,
  });
  const [counters, setCounters] = useState<EventCounters>({
    nextTeamSeq: 1,
    finalistsCount: 0,
    registrationOpen: true,
    capacity: PARTICIPANT_CAP,
    feePerHead: FEE_PER_HEAD,
  });
  const [scheduleDraft, setScheduleDraft] = useState<ScheduleMilestone[]>(DEFAULT_MILESTONES);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [roles, setRoles] = useState<RoleRecord[]>([]);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Pending' | 'Approved' | 'Rejected' | 'Duplicate UTR'>('all');
  const [themeFilter, setThemeFilter] = useState<string>('all');
  const [page, setPage] = useState(1);

  // Drawer & Lazy Proof State
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [drawerProofs, setDrawerProofs] = useState<ProofRecord[]>([]);
  const [loadingProofs, setLoadingProofs] = useState(false);
  const [reasonText, setReasonText] = useState('');
  const [busy, setBusy] = useState(false);

  // Admin Access Form State
  const [newRoleEmail, setNewRoleEmail] = useState('');
  const [newRoleType, setNewRoleType] = useState<PortalRole>('staff');

  useEffect(() => {
    const unsubTeams = onSnapshot(
      query(collection(db, 'teams'), orderBy('createdAt', 'desc'), limit(250)),
      (snap) => {
        setTeams(snap.docs.map((d) => d.data() as TeamRecord));
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'teams');
      }
    );

    const unsubEmails = onSnapshot(
      query(collection(db, 'emailQueue'), orderBy('createdAt', 'desc'), limit(250)),
      (snap) => {
        setEmails(snap.docs.map((d) => d.data() as EmailQueueRecord));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'emailQueue')
    );

    const unsubPub = onSnapshot(doc(db, 'settings', 'public'), (snap) => {
      if (snap.exists()) setPublicSettings(snap.data() as PublicSettings);
    });

    const unsubCnt = onSnapshot(doc(db, 'settings', 'counters'), (snap) => {
      if (snap.exists()) setCounters(snap.data() as EventCounters);
    });

    const unsubSched = onSnapshot(
      query(collection(db, 'schedule'), orderBy('order', 'asc')),
      (snap) => {
        if (!snap.empty) {
          setScheduleDraft(snap.docs.map((d) => d.data() as ScheduleMilestone));
        }
      }
    );

    return () => {
      unsubTeams();
      unsubEmails();
      unsubPub();
      unsubCnt();
      unsubSched();
    };
  }, []);

  const refreshAuditLogs = useCallback(async () => {
    try {
      const logs = await fetchRecentAuditLogs();
      setAuditLogs(logs);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load audit logs.');
    }
  }, []);

  const refreshRoles = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const list = await fetchPortalRoles();
      setRoles(list);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load access roles.');
    }
  }, [isAdmin]);

  useEffect(() => {
    if (activeTab === 'audit') void refreshAuditLogs();
    if (activeTab === 'access' && isAdmin) void refreshRoles();
  }, [activeTab, isAdmin, refreshAuditLogs, refreshRoles]);

  // Lazy load proofs ONLY when a team drawer opens
  useEffect(() => {
    if (!selectedUid) {
      setDrawerProofs([]);
      return;
    }
    let cancelled = false;
    setLoadingProofs(true);
    fetchTeamProofs(selectedUid)
      .then((list) => {
        if (!cancelled) setDrawerProofs(list);
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : 'Unable to load proof images.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingProofs(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedUid]);

  const emailByTeamUid = useMemo(() => {
    const map = new Map<string, EmailQueueRecord>();
    for (const e of emails) {
      if (!map.has(e.teamUid)) map.set(e.teamUid, e);
    }
    return map;
  }, [emails]);

  const filteredTeams = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teams.filter((t) => {
      if (themeFilter !== 'all' && t.theme !== themeFilter) return false;
      if (statusFilter === 'Duplicate UTR') {
        if (!t.duplicateUtr && t.paymentStatus !== 'Duplicate UTR') return false;
      } else if (statusFilter !== 'all' && t.staffStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (t.teamId ?? '').toLowerCase().includes(q) ||
        t.teamName.toLowerCase().includes(q) ||
        t.leadName.toLowerCase().includes(q) ||
        t.leadCollege.toLowerCase().includes(q) ||
        t.utrNormalized.toLowerCase().includes(q)
      );
    });
  }, [teams, search, statusFilter, themeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTeams.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedTeams = useMemo(
    () => filteredTeams.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filteredTeams, currentPage]
  );

  const selectedTeam = useMemo(
    () => teams.find((t) => t.uid === selectedUid) ?? null,
    [teams, selectedUid]
  );

  const stats = useMemo(() => {
    const activeTeams = teams.filter((t) => t.staffStatus !== 'Rejected');
    const participants = activeTeams.reduce((sum, t) => sum + t.memberCount, 0);
    const pending = teams.filter((t) => t.staffStatus === 'Pending').length;
    const approved = teams.filter((t) => t.staffStatus === 'Approved').length;
    const finalists = teams.filter((t) => t.isFinalist).length;
    const perTheme = THEMES.map((theme) => ({
      theme,
      count: teams.filter((t) => t.theme === theme && t.staffStatus !== 'Rejected').length,
    }));
    return {
      totalTeams: teams.length,
      participants: Math.max(participants, publicSettings.participantsRegistered),
      pending,
      approved,
      finalists,
      perTheme,
    };
  }, [teams, publicSettings.participantsRegistered]);

  const handleApprove = async () => {
    if (!selectedTeam) return;
    setErrorMsg(null);
    setFeedbackMsg(null);
    setBusy(true);
    try {
      const issuedId = await staffApproveTeam(selectedTeam.uid, actorEmail);
      setReasonText('');
      setFeedbackMsg(
        `Team "${selectedTeam.teamName}" approved. Assigned Team ID ${issuedId} and queued confirmation email.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to approve team.');
    } finally {
      setBusy(false);
    }
  };

  const handleRejectOrHold = async (decision: 'Rejected' | 'Hold') => {
    if (!selectedTeam) return;
    setErrorMsg(null);
    setFeedbackMsg(null);
    setBusy(true);
    try {
      await staffRejectOrHoldTeam(selectedTeam.uid, decision, actorEmail, reasonText);
      setReasonText('');
      setFeedbackMsg(
        `Recorded "${decision}" for "${selectedTeam.teamName}" and queued notification email.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update team status.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleFinalist = async () => {
    if (!selectedTeam) return;
    setErrorMsg(null);
    setFeedbackMsg(null);
    setBusy(true);
    try {
      const next = !selectedTeam.isFinalist;
      await staffToggleFinalist(selectedTeam.uid, next, actorEmail);
      setFeedbackMsg(
        next
          ? `"${selectedTeam.teamName}" shortlisted as a Final Round Brainstorm finalist.`
          : `"${selectedTeam.teamName}" removed from the finalist shortlist.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to toggle finalist status.');
    } finally {
      setBusy(false);
    }
  };

  const handleMarkSent = async (emailId: string) => {
    setErrorMsg(null);
    try {
      await markEmailDispatched(emailId, actorEmail);
      setFeedbackMsg(`Email record ${emailId} marked as Dispatched.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to mark email as dispatched.');
    }
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedbackMsg(null);
    setBusy(true);
    try {
      await saveScheduleMilestones(scheduleDraft, actorEmail);
      setFeedbackMsg('Published schedule milestones updated live.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save schedule.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleRegistration = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      await setRegistrationOpenState(!publicSettings.registrationOpen, actorEmail);
      setFeedbackMsg(
        !publicSettings.registrationOpen
          ? 'Public registrations are now OPEN.'
          : 'Public registrations are now CLOSED.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to toggle registration state.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Team ID',
      'Team Name',
      'Theme',
      'Members',
      'Fee (INR)',
      'UTR',
      'Payment Status',
      'Staff Status',
      'Finalist',
      'Lead Name',
      'Lead Email',
      'Lead Phone',
      'Lead College',
    ];
    const rows = filteredTeams.map((t) => [
      t.teamId ?? 'PENDING',
      t.teamName,
      t.theme,
      t.memberCount,
      t.paymentAmount,
      t.utrNormalized,
      t.paymentStatus,
      t.staffStatus,
      t.isFinalist ? 'Yes' : 'No',
      t.leadName,
      t.leadEmail,
      t.leadPhone,
      t.leadCollege,
    ]);
    const csv = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zero-hour-2027-teams-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedbackMsg(null);
    setBusy(true);
    try {
      await upsertPortalRole(newRoleEmail, newRoleType, actorEmail);
      setFeedbackMsg(`Granted "${newRoleType}" role to ${newRoleEmail.trim().toLowerCase()}.`);
      setNewRoleEmail('');
      await refreshRoles();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save role.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteRole = async (targetEmail: string) => {
    setErrorMsg(null);
    setFeedbackMsg(null);
    try {
      await deletePortalRole(targetEmail);
      setFeedbackMsg(`Removed portal access for ${targetEmail}.`);
      await refreshRoles();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to remove role.');
    }
  };

  const handleLoadDemo = async () => {
    setErrorMsg(null);
    setFeedbackMsg(null);
    setBusy(true);
    try {
      const count = await loadDemoData(actorEmail);
      setFeedbackMsg(`Loaded ${count} realistic demo teams (flagged demo: true).`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load demo data.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteDemo = async () => {
    setErrorMsg(null);
    setFeedbackMsg(null);
    setBusy(true);
    try {
      const removed = await deleteDemoData(actorEmail);
      setFeedbackMsg(
        removed > 0
          ? `Removed ${removed} demo team record(s) and updated participant counters.`
          : 'No demo team records found to delete.'
      );
      if (selectedTeam?.demo) setSelectedUid(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete demo data.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080714] text-white flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[#26214A] bg-[#0E0C22] flex flex-col justify-between">
        <div>
          <div className="p-5 border-b border-[#26214A] flex items-center gap-3">
            <img
              src={EVENT_CONFIG.identity.ascLogoPath}
              alt="Axiom Secure Crafts emblem"
              referrerPolicy="no-referrer"
              className="h-9 w-9 object-contain"
            />
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-white truncate">ASC Staff Portal</p>
              <p className="font-mono text-[11px] text-[#C084FC] truncate">
                {isAdmin ? 'Admin · Full Governance' : 'Staff · Screening'}
              </p>
            </div>
          </div>

          <nav aria-label="ASC portal navigation" className="p-3 space-y-1">
            {(
              [
                { id: 'teams', label: 'Teams & Screening', icon: FileText },
                { id: 'emails', label: `Email Queue (${emails.filter((e) => e.status === 'Queued').length})`, icon: Mail },
                { id: 'schedule', label: 'Schedule & Window', icon: Calendar },
                { id: 'audit', label: 'Audit Logs', icon: History },
                ...(isAdmin ? [{ id: 'access', label: 'Access & Demo Data', icon: Shield } as const] : []),
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as StaffTab)}
                  className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#7E3AF2] text-white'
                      : 'text-[#B8B5CC] hover:bg-[#151230] hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#26214A] space-y-3">
          <div className="text-xs">
            <p className="font-mono text-[10px] text-[#B8B5CC]">SIGNED IN AS</p>
            <p className="mt-0.5 text-white truncate">{actorEmail}</p>
          </div>
          <div className="flex gap-2">
            <Link
              to="/"
              className="flex-1 text-center border border-[#26214A] px-2 py-2 text-xs text-[#B8B5CC] hover:border-[#C084FC] hover:text-white"
            >
              Website
            </Link>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="flex flex-1 items-center justify-center gap-1.5 border border-[#26214A] px-2 py-2 text-xs text-[#B8B5CC] hover:border-[#C084FC] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="border-b border-[#26214A] bg-[#080714] px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="font-mono text-xs text-[#B8B5CC]">
            <span>Zero Hour 2027</span>
            <span className="mx-2">/</span>
            <span className="text-white uppercase">{activeTab}</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono text-xs text-[#B8B5CC] tabular-nums">
              Participants:{' '}
              <strong className="text-white">{stats.participants}</strong> / {PARTICIPANT_CAP}
            </span>
            <span className="font-mono text-xs text-[#B8B5CC] tabular-nums">
              Finalists: <strong className="text-[#C084FC]">{stats.finalists}</strong> / {FINALISTS}
            </span>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 border border-[#26214A] bg-[#0E0C22] px-3 py-1.5 text-xs font-medium text-white hover:border-[#C084FC]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        </header>

        {(errorMsg || feedbackMsg) && (
          <div className="px-6 pt-4">
            {errorMsg && (
              <div
                role="alert"
                className="border border-[#DC2626] bg-[#1C0A12] px-4 py-3 text-xs text-white"
              >
                {errorMsg}
              </div>
            )}
            {feedbackMsg && (
              <div
                role="status"
                className="border border-[#16A34A] bg-[#0B1C14] px-4 py-3 text-xs text-white"
              >
                {feedbackMsg}
              </div>
            )}
          </div>
        )}

        <main className="flex-1 p-6 space-y-6">
          {/* KPI Strip & Theme Counts */}
          <div className="grid grid-cols-2 gap-px bg-[#26214A] border border-[#26214A] sm:grid-cols-5">
            {[
              { label: 'Total Teams', value: stats.totalTeams },
              { label: 'Participants / 500', value: `${stats.participants} / ${PARTICIPANT_CAP}` },
              { label: 'Pending Screening', value: stats.pending },
              { label: 'Team IDs Issued', value: stats.approved },
              { label: 'Finalists / 20', value: `${stats.finalists} / ${FINALISTS}` },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-[#0E0C22] p-4">
                <p className="font-mono text-[10px] text-[#B8B5CC] uppercase">{kpi.label}</p>
                <p className="mt-1.5 font-display text-xl font-bold text-white tabular-nums">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-px bg-[#26214A] border border-[#26214A] sm:grid-cols-5">
            {stats.perTheme.map((item) => (
              <div key={item.theme} className="bg-[#080714] px-4 py-2.5 flex items-center justify-between text-xs">
                <span className="font-mono text-[#B8B5CC]">{item.theme}</span>
                <span className="font-mono font-semibold text-white tabular-nums">{item.count}</span>
              </div>
            ))}
          </div>

          {loading ? (
            <div className="border border-[#26214A] bg-[#0E0C22] p-12 text-center font-mono text-xs text-[#B8B5CC]">
              Loading live Firestore teams...
            </div>
          ) : activeTab === 'teams' ? (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              {/* Left Table */}
              <div className="xl:col-span-7 space-y-4">
                <div className="flex flex-wrap gap-3">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B8B5CC]" />
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                      }}
                      placeholder="Filter team ID or team..."
                      className="w-full border border-[#26214A] bg-[#0E0C22] py-2 pl-9 pr-3 text-xs text-white placeholder:text-[#B8B5CC]/60 focus:border-[#C084FC] focus:outline-none"
                    />
                  </div>
                  <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value as typeof statusFilter);
                      setPage(1);
                    }}
                    className="border border-[#26214A] bg-[#0E0C22] px-3 py-2 text-xs text-white focus:border-[#C084FC] focus:outline-none"
                  >
                    <option value="all">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Duplicate UTR">Duplicate UTR</option>
                  </select>
                  <select
                    aria-label="Filter by theme"
                    value={themeFilter}
                    onChange={(e) => {
                      setThemeFilter(e.target.value);
                      setPage(1);
                    }}
                    className="border border-[#26214A] bg-[#0E0C22] px-3 py-2 text-xs text-white focus:border-[#C084FC] focus:outline-none"
                  >
                    <option value="all">All Themes</option>
                    {THEMES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="overflow-x-auto border border-[#26214A] bg-[#0E0C22]">
                  <table className="w-full min-w-[660px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#26214A] font-mono text-[11px] text-[#B8B5CC]">
                        <th className="p-3 font-medium">TEAM ID</th>
                        <th className="p-3 font-medium">TEAM NAME</th>
                        <th className="p-3 font-medium">THEME</th>
                        <th className="p-3 font-medium">MEMBERS</th>
                        <th className="p-3 font-medium">STATUS</th>
                        <th className="p-3 font-medium">EMAIL QUEUE</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#26214A]">
                      {pagedTeams.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-[#B8B5CC]">
                            No team registrations match the active filters.
                          </td>
                        </tr>
                      ) : (
                        pagedTeams.map((team) => {
                          const selected = selectedUid === team.uid;
                          const latestEmail = emailByTeamUid.get(team.uid);
                          return (
                            <tr
                              key={team.uid}
                              onClick={() => setSelectedUid(team.uid)}
                              className={`cursor-pointer transition-colors ${
                                selected ? 'bg-[#151230]' : 'hover:bg-[#151230]/60'
                              }`}
                            >
                              <td className="p-3 font-mono tabular-nums align-top">
                                <p className="font-semibold text-[#C084FC]">
                                  {team.teamId ?? 'PENDING'}
                                </p>
                                {team.isFinalist && (
                                  <div className="mt-1">
                                    <FinalistBadge />
                                  </div>
                                )}
                              </td>
                              <td className="p-3 align-top">
                                <p className="font-semibold text-white">
                                  {team.teamName}{' '}
                                  {team.demo && (
                                    <span className="ml-1 font-mono text-[10px] text-[#DCA131]">
                                      [DEMO]
                                    </span>
                                  )}
                                </p>
                                <p className="mt-0.5 text-[11px] text-[#B8B5CC]">
                                  {team.leadName} · {team.utrNormalized}
                                </p>
                              </td>
                              <td className="p-3 align-top font-mono text-[11px] text-[#B8B5CC]">
                                {team.theme}
                              </td>
                              <td className="p-3 align-top font-mono tabular-nums text-white">
                                {team.memberCount} (₹{team.paymentAmount})
                              </td>
                              <td className="p-3 align-top space-y-1">
                                <div>
                                  <StaffStatusBadge status={team.staffStatus} />
                                </div>
                                <div>
                                  <PaymentStatusBadge status={team.paymentStatus} />
                                </div>
                              </td>
                              <td className="p-3 align-top">
                                <EmailQueueBadge status={latestEmail?.status ?? null} />
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between text-xs font-mono text-[#B8B5CC]">
                  <span>
                    Page {currentPage} of {totalPages} ({filteredTeams.length} teams)
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="border border-[#26214A] px-3 py-1.5 text-white disabled:opacity-40"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="border border-[#26214A] px-3 py-1.5 text-white disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Detail Drawer */}
              <div className="xl:col-span-5">
                {!selectedTeam ? (
                  <div className="border border-[#26214A] bg-[#0E0C22] p-8 text-center text-xs text-[#B8B5CC]">
                    Select a team row to inspect details, view compressed proof images, and record
                    screening decisions.
                  </div>
                ) : (
                  <div className="border border-[#26214A] bg-[#0E0C22] p-6 space-y-6">
                    <div className="flex items-start justify-between gap-4 border-b border-[#26214A] pb-4">
                      <div>
                        <p className="font-mono text-xs text-[#B8B5CC]">
                          {selectedTeam.submissionRef} · {selectedTeam.theme}
                        </p>
                        <h2 className="mt-1 font-display text-xl font-bold text-white">
                          {selectedTeam.teamName}
                        </h2>
                        <p className="text-xs text-[#B8B5CC]">{selectedTeam.leadCollege}</p>
                      </div>
                      <div className="text-right font-mono">
                        <p className="text-[10px] text-[#B8B5CC]">OFFICIAL TEAM ID</p>
                        <p className="text-base font-bold text-[#C084FC] tabular-nums">
                          {selectedTeam.teamId ?? 'UNASSIGNED'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 border-b border-[#26214A] pb-4 text-xs">
                      <div>
                        <p className="font-mono text-[10px] text-[#B8B5CC]">STAFF SCREENING</p>
                        <div className="mt-1">
                          <StaffStatusBadge status={selectedTeam.staffStatus} />
                        </div>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] text-[#B8B5CC]">
                          COLLEGE PAYMENT (READ-ONLY)
                        </p>
                        <div className="mt-1">
                          <PaymentStatusBadge status={selectedTeam.paymentStatus} />
                        </div>
                      </div>
                    </div>

                    {selectedTeam.abstract && (
                      <div className="text-xs space-y-1.5">
                        <p className="font-mono text-[11px] text-[#C084FC]">DOMAIN ABSTRACT</p>
                        <p className="leading-relaxed text-neutral-200">{selectedTeam.abstract}</p>
                      </div>
                    )}

                    {/* Roster */}
                    <div className="text-xs space-y-2">
                      <p className="font-mono text-[11px] text-[#B8B5CC]">
                        TEAM ROSTER ({selectedTeam.memberCount} PARTICIPANTS · ₹{selectedTeam.paymentAmount})
                      </p>
                      <ul className="divide-y divide-[#26214A] border border-[#26214A] bg-[#080714]">
                        <li className="p-3">
                          <p className="font-semibold text-white">
                            {selectedTeam.leadName}{' '}
                            <span className="ml-1 font-mono text-[10px] text-[#C084FC]">LEAD</span>
                          </p>
                          <p className="text-[#B8B5CC]">
                            {selectedTeam.leadEmail} · {selectedTeam.leadPhone}
                          </p>
                          <p className="font-mono text-[11px] text-[#B8B5CC]">
                            {selectedTeam.leadDepartment} ({selectedTeam.leadYear}) · ID:{' '}
                            {selectedTeam.leadCollegeId}
                          </p>
                        </li>
                        {selectedTeam.members.map((m, idx) => (
                          <li key={idx} className="p-3">
                            <p className="font-semibold text-white">{m.name}</p>
                            <p className="text-[#B8B5CC]">{m.email}</p>
                            <p className="font-mono text-[11px] text-[#B8B5CC]">
                              {m.college} · ID: {m.collegeId}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Lazy-loaded Proof Images */}
                    <div className="text-xs space-y-2 border-t border-[#26214A] pt-4">
                      <p className="font-mono text-[11px] text-[#C084FC]">
                        PROOF IMAGES (LOADED ON DEMAND)
                      </p>
                      {loadingProofs ? (
                        <p className="font-mono text-[11px] text-[#B8B5CC]">
                          Fetching compressed JPEG proofs...
                        </p>
                      ) : drawerProofs.length === 0 ? (
                        <p className="text-[#B8B5CC]">
                          No uploaded proof documents attached to this record.
                        </p>
                      ) : (
                        <div className="grid grid-cols-2 gap-3">
                          {drawerProofs.map((p) => (
                            <div key={p.id} className="border border-[#26214A] bg-[#080714] p-2">
                              <img
                                src={p.dataUrl}
                                alt={p.label}
                                className="h-28 w-full object-cover"
                              />
                              <p className="mt-1.5 truncate font-mono text-[10px] text-white">
                                {p.label}
                              </p>
                              <p className="font-mono text-[10px] text-[#B8B5CC]">
                                {(p.byteSize / 1024).toFixed(1)} KB JPEG
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Staff Actions */}
                    <div className="border-t border-[#26214A] pt-5 space-y-3">
                      <label htmlFor="staff-reason" className="block font-mono text-[11px] text-[#B8B5CC]">
                        SCREENING NOTE / REASON (REQUIRED FOR HOLD OR REJECT)
                      </label>
                      <textarea
                        id="staff-reason"
                        rows={2}
                        value={reasonText}
                        onChange={(e) => setReasonText(e.target.value)}
                        placeholder="Enter screening notes or rejection/hold reason..."
                        className="w-full border border-[#26214A] bg-[#080714] p-3 text-xs text-white focus:border-[#C084FC] focus:outline-none"
                      />

                      {selectedTeam.paymentStatus !== 'Approved' && (
                        <p className="font-mono text-[11px] text-[#FBBF24]">
                          Approval gated: College must approve payment (₹{selectedTeam.paymentAmount})
                          before a sequential Team ID can be issued.
                        </p>
                      )}

                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <button
                          type="button"
                          disabled={busy || selectedTeam.paymentStatus !== 'Approved'}
                          onClick={() => void handleApprove()}
                          className="inline-flex items-center justify-center gap-1.5 bg-[#16A34A] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#15803D] disabled:opacity-40"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleRejectOrHold('Hold')}
                          className="inline-flex items-center justify-center gap-1.5 border border-[#D97706] bg-[#2D1F0E] px-3 py-2.5 text-xs font-semibold text-[#FBBF24] hover:bg-[#D97706] hover:text-white disabled:opacity-40"
                        >
                          <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Hold</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleRejectOrHold('Rejected')}
                          className="inline-flex items-center justify-center gap-1.5 bg-[#DC2626] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-40"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reject</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy || selectedTeam.staffStatus !== 'Approved'}
                          onClick={() => void handleToggleFinalist()}
                          className="inline-flex items-center justify-center gap-1.5 border border-[#C084FC] bg-[#1A1138] px-3 py-2.5 text-xs font-semibold text-[#C084FC] hover:bg-[#7E3AF2] hover:text-white disabled:opacity-40"
                        >
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{selectedTeam.isFinalist ? 'Unmark' : 'Finalist'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === 'emails' ? (
            <div className="space-y-4">
              <div className="border border-[#26214A] bg-[#0E0C22] p-5">
                <h2 className="font-display text-lg font-bold text-white">
                  Participant Notification Queue
                </h2>
                <p className="mt-1 text-xs text-[#B8B5CC]">
                  Records remain <strong className="text-[#FBBF24]">Queued</strong> until an
                  organiser clicks &ldquo;Open in mail app&rdquo; and confirms dispatch via
                  &ldquo;Mark as sent&rdquo;.
                </p>
              </div>

              <div className="overflow-x-auto border border-[#26214A] bg-[#0E0C22]">
                <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#26214A] font-mono text-[11px] text-[#B8B5CC]">
                      <th className="p-3.5">RECIPIENT</th>
                      <th className="p-3.5">EVENT / TEAM ID</th>
                      <th className="p-3.5">SUBJECT</th>
                      <th className="p-3.5">STATUS</th>
                      <th className="p-3.5 text-right">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#26214A]">
                    {emails.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-[#B8B5CC]">
                          No queued emails yet.
                        </td>
                      </tr>
                    ) : (
                      emails.map((item) => (
                        <tr key={item.id}>
                          <td className="p-3.5 font-mono text-white">{item.to}</td>
                          <td className="p-3.5 font-mono">
                            <span className="text-[#C084FC]">{item.teamId ?? '—'}</span>
                            <span className="block text-[11px] text-[#B8B5CC]">
                              {item.eventType}
                            </span>
                          </td>
                          <td className="p-3.5 text-neutral-200 max-w-sm truncate">{item.subject}</td>
                          <td className="p-3.5">
                            <EmailQueueBadge status={item.status} />
                          </td>
                          <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                            <a
                              href={buildMailtoHref(item.to, item.subject, item.body)}
                              className="inline-flex items-center gap-1 border border-[#26214A] bg-[#080714] px-3 py-1.5 text-xs text-white hover:border-[#C084FC]"
                            >
                              <span>Open in mail app</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                            {item.status === 'Queued' && (
                              <button
                                type="button"
                                onClick={() => void handleMarkSent(item.id)}
                                className="inline-flex items-center gap-1 bg-[#16A34A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#15803D]"
                              >
                                <Check className="h-3 w-3" aria-hidden="true" />
                                <span>Mark as sent</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === 'schedule' ? (
            <div className="space-y-6">
              <div className="border border-[#26214A] bg-[#0E0C22] p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    Public Registration Gate
                  </h2>
                  <p className="mt-1 text-xs text-[#B8B5CC]">
                    Current status:{' '}
                    <strong className={publicSettings.registrationOpen ? 'text-[#4ADE80]' : 'text-[#FCA5A5]'}>
                      {publicSettings.registrationOpen ? 'OPEN' : 'CLOSED'}
                    </strong>{' '}
                    · {publicSettings.participantsRegistered} of {publicSettings.capacity} registered
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleToggleRegistration()}
                  className="zh-btn-primary px-5 py-2.5 text-xs font-semibold disabled:opacity-50"
                >
                  {publicSettings.registrationOpen ? 'Close Registration' : 'Open Registration'}
                </button>
              </div>

              <form
                onSubmit={(e) => void handleSaveSchedule(e)}
                className="border border-[#26214A] bg-[#0E0C22] p-6 space-y-5"
              >
                <h2 className="font-display text-lg font-bold text-white">
                  Edit Public Schedule Milestones
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {scheduleDraft.map((m, idx) => (
                    <div key={m.id} className="border border-[#26214A] bg-[#080714] p-4 space-y-3">
                      <p className="font-mono text-xs text-[#C084FC]">{m.label}</p>
                      <input
                        type="text"
                        required
                        aria-label={`${m.label} value`}
                        value={m.value}
                        onChange={(e) =>
                          setScheduleDraft((prev) =>
                            prev.map((row, i) => (i === idx ? { ...row, value: e.target.value } : row))
                          )
                        }
                        className="w-full border border-[#26214A] bg-[#0E0C22] px-3 py-2 text-sm text-white focus:border-[#C084FC] focus:outline-none"
                      />
                      <textarea
                        rows={2}
                        aria-label={`${m.label} detail`}
                        value={m.detail}
                        onChange={(e) =>
                          setScheduleDraft((prev) =>
                            prev.map((row, i) => (i === idx ? { ...row, detail: e.target.value } : row))
                          )
                        }
                        className="w-full border border-[#26214A] bg-[#0E0C22] p-2.5 text-xs text-[#B8B5CC] focus:border-[#C084FC] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="zh-btn-primary px-6 py-3 text-xs font-semibold disabled:opacity-50"
                >
                  Save Schedule Milestones
                </button>
              </form>
            </div>
          ) : activeTab === 'audit' ? (
            <div className="overflow-x-auto border border-[#26214A] bg-[#0E0C22]">
              <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#26214A] font-mono text-[11px] text-[#B8B5CC]">
                    <th className="p-3.5">TIME</th>
                    <th className="p-3.5">ACTOR</th>
                    <th className="p-3.5">ACTION</th>
                    <th className="p-3.5">TEAM</th>
                    <th className="p-3.5">TRANSITION</th>
                    <th className="p-3.5">REASON</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#26214A]">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="p-3.5 font-mono text-[11px] text-[#B8B5CC] whitespace-nowrap">
                        {formatTs(log.createdAt)}
                      </td>
                      <td className="p-3.5 text-white">
                        {log.actorEmail}{' '}
                        <span className="font-mono text-[10px] text-[#C084FC]">
                          ({log.actorRole})
                        </span>
                      </td>
                      <td className="p-3.5 font-mono text-white">{log.action}</td>
                      <td className="p-3.5 text-white">{log.teamName}</td>
                      <td className="p-3.5 font-mono text-[11px] text-[#B8B5CC]">
                        {log.fromStatus} → {log.toStatus}
                      </td>
                      <td className="p-3.5 text-[#B8B5CC]">{log.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            /* Admin Access & Demo Tools */
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 border border-[#26214A] bg-[#0E0C22] p-6 space-y-5">
                <h2 className="font-display text-lg font-bold text-white">
                  Portal Access Roles (Allowlist)
                </h2>
                <form onSubmit={(e) => void handleAddRole(e)} className="flex flex-wrap gap-3">
                  <input
                    type="email"
                    required
                    value={newRoleEmail}
                    onChange={(e) => setNewRoleEmail(e.target.value)}
                    placeholder="Add Google email..."
                    className="flex-1 min-w-[200px] border border-[#26214A] bg-[#080714] px-3.5 py-2.5 text-xs text-white focus:border-[#C084FC] focus:outline-none"
                  />
                  <select
                    aria-label="Role type"
                    value={newRoleType}
                    onChange={(e) => setNewRoleType(e.target.value as PortalRole)}
                    className="border border-[#26214A] bg-[#080714] px-3 py-2.5 text-xs text-white"
                  >
                    <option value="staff">Staff (ASC)</option>
                    <option value="college">College (Payments)</option>
                    <option value="admin">Admin (Full)</option>
                  </select>
                  <button
                    type="submit"
                    disabled={busy}
                    className="zh-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold"
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save Role</span>
                  </button>
                </form>

                <ul className="divide-y divide-[#26214A] border border-[#26214A] bg-[#080714] text-xs">
                  {roles.map((r) => (
                    <li key={r.email} className="p-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-mono text-white">{r.email}</p>
                        <p className="font-mono text-[11px] text-[#C084FC] uppercase">{r.role}</p>
                      </div>
                      {r.email !== OWNER_EMAIL && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteRole(r.email)}
                          className="inline-flex items-center gap-1 border border-[#26214A] px-2.5 py-1 text-xs text-[#FCA5A5] hover:border-[#DC2626]"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 border border-[#26214A] bg-[#0E0C22] p-6 space-y-5">
                <div className="flex items-center gap-2 font-mono text-xs text-[#DCA131]">
                  <Database className="h-4 w-4" aria-hidden="true" />
                  <span>ADMIN DEMO FIXTURE TOOLS</span>
                </div>
                <h2 className="font-display text-lg font-bold text-white">
                  Load or Delete Sample Teams
                </h2>
                <p className="text-xs leading-relaxed text-[#B8B5CC]">
                  Loads 5 flagged demo teams (Aegis Grid, Pulse Ledger, Kaveri Telemetry, Triage
                  Core, Monolith Vault) marked <code className="font-mono">demo: true</code> for
                  walkthroughs and QA. Delete removes only <code className="font-mono">demo: true</code>{' '}
                  records cleanly.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleLoadDemo()}
                    className="zh-btn-primary px-5 py-3 text-xs font-semibold disabled:opacity-50"
                  >
                    Load demo data
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDeleteDemo()}
                    className="border border-[#DC2626] bg-[#1C0A12] px-5 py-3 text-xs font-semibold text-[#FCA5A5] hover:bg-[#DC2626] hover:text-white disabled:opacity-50"
                  >
                    Delete demo data
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
