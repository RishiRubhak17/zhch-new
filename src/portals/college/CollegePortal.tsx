import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import {
  AlertOctagon,
  Check,
  CreditCard,
  Download,
  History,
  LogOut,
  Search,
  X,
} from 'lucide-react';
import { FEE_PER_HEAD } from '@/src/config';
import { usePageTitle } from '@/src/hooks/usePageTitle';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase/client';
import {
  collegeApprovePayment,
  collegeRejectOrMarkDuplicate,
  fetchRecentAuditLogs,
  fetchTeamProofs,
} from '@/src/lib/firebase/portalApi';
import type { AuditLogRecord, ProofRecord, TeamRecord } from '@/src/lib/firebase/types';
import { PortalAuthGate } from '@/src/portals/shared/PortalAuthGate';
import { PaymentStatusBadge, StaffStatusBadge } from '@/src/portals/shared/PortalBadge';

type CollegeTab = 'payments' | 'audit';

const PAGE_SIZE = 50;

function formatTs(ts: unknown): string {
  if (!ts) return '—';
  if (
    typeof ts === 'object' &&
    ts !== null &&
    'toDate' in ts &&
    typeof (ts as { toDate: () => Date }).toDate === 'function'
  ) {
    return (ts as { toDate: () => Date }).toDate().toLocaleString();
  }
  return String(ts);
}

function escapeCsvCell(val: unknown): string {
  const s = String(val ?? '');
  return `"${s.replace(/"/g, '""')}"`;
}

export function CollegePortalPage() {
  usePageTitle('College Portal');
  return (
    <PortalAuthGate
      portalArea="college"
      portalTitle="College Administration Portal"
      portalSubtitle="Sri Vijay Vidyalaya College of Arts and Science — Payment Verification (₹250 / Head)"
    >
      {({ actorEmail, onSignOut }) => (
        <CollegeWorkspace actorEmail={actorEmail} onSignOut={onSignOut} />
      )}
    </PortalAuthGate>
  );
}

function CollegeWorkspace({
  actorEmail,
  onSignOut,
}: {
  actorEmail: string;
  onSignOut: () => Promise<void>;
}) {
  const [activeTab, setActiveTab] = useState<CollegeTab>('payments');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const [teams, setTeams] = useState<TeamRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  // Search, filter & pagination
  const [search, setSearch] = useState('');
  const [utrFilter, setUtrFilter] = useState<'all' | 'Pending' | 'Approved' | 'Duplicate UTR'>('all');
  const [page, setPage] = useState(1);

  // Drawer & lazy proofs
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [drawerProofs, setDrawerProofs] = useState<ProofRecord[]>([]);
  const [loadingProofs, setLoadingProofs] = useState(false);
  const [reasonText, setReasonText] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(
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
    return unsub;
  }, []);

  const refreshAuditLogs = useCallback(async () => {
    try {
      const logs = await fetchRecentAuditLogs();
      setAuditLogs(logs);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load audit logs.');
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'audit') void refreshAuditLogs();
  }, [activeTab, refreshAuditLogs]);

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

  const filteredTeams = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teams.filter((t) => {
      if (utrFilter === 'Duplicate UTR') {
        if (!t.duplicateUtr && t.paymentStatus !== 'Duplicate UTR') return false;
      } else if (utrFilter !== 'all' && t.paymentStatus !== utrFilter) {
        return false;
      }
      if (!q) return true;
      return (
        t.utrNormalized.toLowerCase().includes(q) ||
        t.teamName.toLowerCase().includes(q) ||
        t.leadName.toLowerCase().includes(q) ||
        t.leadEmail.toLowerCase().includes(q) ||
        (t.teamId ?? '').toLowerCase().includes(q)
      );
    });
  }, [teams, search, utrFilter]);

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
    const total = teams.length;
    const pending = teams.filter((t) => t.paymentStatus === 'Pending').length;
    const approved = teams.filter((t) => t.paymentStatus === 'Approved').length;
    const duplicates = teams.filter(
      (t) => t.duplicateUtr || t.paymentStatus === 'Duplicate UTR'
    ).length;
    const verifiedFee = teams
      .filter((t) => t.paymentStatus === 'Approved')
      .reduce((sum, t) => sum + t.paymentAmount, 0);
    return { total, pending, approved, duplicates, verifiedFee };
  }, [teams]);

  const handleApprovePayment = async () => {
    if (!selectedTeam) return;
    setErrorMsg(null);
    setFeedbackMsg(null);
    setBusy(true);
    try {
      await collegeApprovePayment(selectedTeam.uid, actorEmail);
      setReasonText('');
      setFeedbackMsg(
        `Approved ₹${selectedTeam.paymentAmount} (${selectedTeam.memberCount} × ₹${FEE_PER_HEAD}) for "${selectedTeam.teamName}".`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to approve payment.');
    } finally {
      setBusy(false);
    }
  };

  const handleRejectOrDuplicate = async (decision: 'Rejected' | 'Duplicate UTR') => {
    if (!selectedTeam) return;
    setErrorMsg(null);
    setFeedbackMsg(null);
    setBusy(true);
    try {
      await collegeRejectOrMarkDuplicate(selectedTeam.uid, decision, actorEmail, reasonText);
      setReasonText('');
      setFeedbackMsg(
        `Recorded "${decision}" for "${selectedTeam.teamName}" and queued notification email.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update payment record.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'UTR Number',
      'Team Name',
      'Team Lead',
      'Lead Email',
      'Members',
      'Fee (INR)',
      'Payment Status',
      'Duplicate UTR',
      'Staff Status',
      'Team ID',
    ];
    const rows = filteredTeams.map((t) => [
      t.utrNormalized,
      t.teamName,
      t.leadName,
      t.leadEmail,
      t.memberCount,
      t.paymentAmount,
      t.paymentStatus,
      t.duplicateUtr ? 'Yes' : 'No',
      t.staffStatus,
      t.teamId ?? 'PENDING',
    ]);
    const csv = [headers, ...rows].map((r) => r.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zero-hour-2027-fee-reconciliation-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#080714] text-white flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[#26214A] bg-[#0E0C22] flex flex-col justify-between">
        <div>
          <div className="p-5 border-b border-[#26214A]">
            <p className="font-display text-sm font-bold text-white">College Admin Portal</p>
            <p className="mt-0.5 font-mono text-[11px] text-[#8FA7FE]">
              Sri Vijay Vidyalaya · ₹250 / Head
            </p>
          </div>

          <nav aria-label="College portal navigation" className="p-3 space-y-1">
            {(
              [
                { id: 'payments', label: 'Payment Verification', icon: CreditCard },
                { id: 'audit', label: 'Audit Logs', icon: History },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#1E3A8A] text-white'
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
              className="flex-1 text-center border border-[#26214A] px-2 py-2 text-xs text-[#B8B5CC] hover:border-[#8FA7FE] hover:text-white"
            >
              Website
            </Link>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="flex flex-1 items-center justify-center gap-1.5 border border-[#26214A] px-2 py-2 text-xs text-[#B8B5CC] hover:border-[#8FA7FE] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="border-b border-[#26214A] bg-[#080714] px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-[#8FA7FE]">
              Sri Vijay Vidyalaya College of Arts and Science
            </p>
            <h1 className="font-display text-base font-bold text-white">
              Payment Verification (₹250 / Head)
            </h1>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 border border-[#26214A] bg-[#0E0C22] px-3 py-1.5 text-xs font-medium text-white hover:border-[#8FA7FE]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Fee CSV</span>
          </button>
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
          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-px bg-[#26214A] border border-[#26214A] sm:grid-cols-5">
            {[
              { label: 'Total Records', value: stats.total },
              { label: 'Pending UTRs', value: stats.pending },
              { label: 'Approved Payments', value: stats.approved },
              { label: 'Duplicate UTRs', value: stats.duplicates, alert: stats.duplicates > 0 },
              { label: 'Verified Fee Total', value: `₹${stats.verifiedFee.toLocaleString('en-IN')}` },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-[#0E0C22] p-4">
                <p className="font-mono text-[10px] text-[#B8B5CC] uppercase">{kpi.label}</p>
                <p
                  className={`mt-1.5 font-display text-xl font-bold tabular-nums ${
                    kpi.alert ? 'text-[#FCA5A5]' : 'text-white'
                  }`}
                >
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          {loading ? (
            <div className="border border-[#26214A] bg-[#0E0C22] p-12 text-center font-mono text-xs text-[#B8B5CC]">
              Loading live payment records...
            </div>
          ) : activeTab === 'audit' ? (
            <div className="overflow-x-auto border border-[#26214A] bg-[#0E0C22]">
              <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#26214A] font-mono text-[11px] text-[#B8B5CC]">
                    <th className="p-3.5">TIME</th>
                    <th className="p-3.5">ACTOR</th>
                    <th className="p-3.5">ACTION</th>
                    <th className="p-3.5">TEAM</th>
                    <th className="p-3.5">REASON</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#26214A]">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="p-3.5 font-mono text-[11px] text-[#B8B5CC] whitespace-nowrap">
                        {formatTs(log.createdAt)}
                      </td>
                      <td className="p-3.5 text-white">{log.actorEmail}</td>
                      <td className="p-3.5 font-mono text-white">{log.action}</td>
                      <td className="p-3.5 text-white">{log.teamName}</td>
                      <td className="p-3.5 text-[#B8B5CC]">{log.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              {/* Table */}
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
                      placeholder="Search UTR, team, lead..."
                      className="w-full border border-[#26214A] bg-[#0E0C22] py-2 pl-9 pr-3 text-xs text-white placeholder:text-[#B8B5CC]/60 focus:border-[#8FA7FE] focus:outline-none"
                    />
                  </div>
                  <select
                    aria-label="Filter UTR status"
                    value={utrFilter}
                    onChange={(e) => {
                      setUtrFilter(e.target.value as typeof utrFilter);
                      setPage(1);
                    }}
                    className="border border-[#26214A] bg-[#0E0C22] px-3 py-2 text-xs text-white focus:border-[#8FA7FE] focus:outline-none"
                  >
                    <option value="all">All UTRs</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Duplicate UTR">Duplicate UTR</option>
                  </select>
                </div>

                <div className="overflow-x-auto border border-[#26214A] bg-[#0E0C22]">
                  <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#26214A] font-mono text-[11px] text-[#B8B5CC]">
                        <th className="p-3 font-medium">UTR NUMBER</th>
                        <th className="p-3 font-medium">TEAM LEAD</th>
                        <th className="p-3 font-medium">FEE</th>
                        <th className="p-3 font-medium">STATUS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#26214A]">
                      {pagedTeams.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-8 text-center text-[#B8B5CC]">
                            No payment records match the current filters.
                          </td>
                        </tr>
                      ) : (
                        pagedTeams.map((team) => {
                          const selected = selectedUid === team.uid;
                          return (
                            <tr
                              key={team.uid}
                              onClick={() => setSelectedUid(team.uid)}
                              className={`cursor-pointer transition-colors ${
                                selected ? 'bg-[#151230]' : 'hover:bg-[#151230]/60'
                              }`}
                            >
                              <td className="p-3 font-mono tabular-nums align-top">
                                <p className="font-semibold text-white">{team.utrNormalized}</p>
                                <p className="mt-0.5 text-[11px] text-[#B8B5CC]">
                                  {team.teamName}{' '}
                                  {team.demo && (
                                    <span className="text-[#DCA131]">[DEMO]</span>
                                  )}
                                </p>
                              </td>
                              <td className="p-3 align-top">
                                <p className="font-medium text-white">{team.leadName}</p>
                                <p className="text-[11px] text-[#B8B5CC]">{team.leadEmail}</p>
                              </td>
                              <td className="p-3 font-mono tabular-nums align-top text-white">
                                ₹{team.paymentAmount.toLocaleString('en-IN')} ({team.memberCount} × ₹{FEE_PER_HEAD})
                              </td>
                              <td className="p-3 align-top">
                                <PaymentStatusBadge status={team.paymentStatus} />
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between text-xs font-mono text-[#B8B5CC]">
                  <span>
                    Page {currentPage} of {totalPages} ({filteredTeams.length} records)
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

              {/* Detail Drawer */}
              <div className="xl:col-span-5">
                {!selectedTeam ? (
                  <div className="border border-[#26214A] bg-[#0E0C22] p-8 text-center text-xs text-[#B8B5CC]">
                    Select a row to inspect payment receipt, member college IDs, and verify the ₹
                    {FEE_PER_HEAD}/head fee.
                  </div>
                ) : (
                  <div className="border border-[#26214A] bg-[#0E0C22] p-6 space-y-6">
                    <div className="flex items-start justify-between gap-4 border-b border-[#26214A] pb-4">
                      <div>
                        <p className="font-mono text-xs text-[#8FA7FE]">
                          {selectedTeam.submissionRef} · {selectedTeam.utrNormalized}
                        </p>
                        <h2 className="mt-1 font-display text-xl font-bold text-white">
                          {selectedTeam.teamName}
                        </h2>
                        <p className="text-xs text-[#B8B5CC]">
                          Lead: {selectedTeam.leadName} ({selectedTeam.leadEmail})
                        </p>
                      </div>
                      <div className="text-right font-mono">
                        <p className="text-[10px] text-[#B8B5CC]">EXPECTED FEE</p>
                        <p className="text-base font-bold text-white tabular-nums">
                          ₹{selectedTeam.memberCount * FEE_PER_HEAD}
                        </p>
                      </div>
                    </div>

                    {selectedTeam.duplicateUtr && (
                      <div
                        role="alert"
                        className="border border-[#DC2626] bg-[#1C0A12] p-4 text-xs space-y-1"
                      >
                        <p className="font-mono font-semibold text-[#FCA5A5] flex items-center gap-2">
                          <AlertOctagon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>DUPLICATE UTR DETECTED</span>
                        </p>
                        <p className="text-neutral-200">
                          UTR <code className="font-mono">{selectedTeam.utrNormalized}</code> is
                          linked with another team ({selectedTeam.duplicateOfUid ?? 'check UTR index'}).
                        </p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 border-b border-[#26214A] pb-4 text-xs">
                      <div>
                        <p className="font-mono text-[10px] text-[#B8B5CC]">COLLEGE PAYMENT</p>
                        <div className="mt-1">
                          <PaymentStatusBadge status={selectedTeam.paymentStatus} />
                        </div>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] text-[#B8B5CC]">
                          ASC SCREENING (READ-ONLY)
                        </p>
                        <div className="mt-1">
                          <StaffStatusBadge status={selectedTeam.staffStatus} />
                        </div>
                      </div>
                    </div>

                    {/* Lazy-loaded Receipt & Member IDs */}
                    <div className="text-xs space-y-2">
                      <p className="font-mono text-[11px] text-[#8FA7FE]">
                        RECEIPT &amp; MEMBER COLLEGE IDS (LOADED ON DEMAND)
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
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* College Decision Controls */}
                    <div className="border-t border-[#26214A] pt-5 space-y-3">
                      <label
                        htmlFor="college-reason"
                        className="block font-mono text-[11px] text-[#B8B5CC]"
                      >
                        VERIFICATION NOTE / REASON (REQUIRED FOR REJECT OR DUPLICATE)
                      </label>
                      <textarea
                        id="college-reason"
                        rows={2}
                        value={reasonText}
                        onChange={(e) => setReasonText(e.target.value)}
                        placeholder="Enter reconciliation note, fee discrepancy, or duplicate UTR details..."
                        className="w-full border border-[#26214A] bg-[#080714] p-3 text-xs text-white focus:border-[#8FA7FE] focus:outline-none"
                      />

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleApprovePayment()}
                          className="inline-flex items-center justify-center gap-1.5 bg-[#16A34A] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#15803D] disabled:opacity-40"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Approve payment</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleRejectOrDuplicate('Rejected')}
                          className="inline-flex items-center justify-center gap-1.5 bg-[#DC2626] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-40"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reject</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleRejectOrDuplicate('Duplicate UTR')}
                          className="inline-flex items-center justify-center gap-1.5 border border-[#DC2626] bg-[#1C0A12] px-3 py-2.5 text-xs font-semibold text-[#FCA5A5] hover:bg-[#DC2626] hover:text-white disabled:opacity-40"
                        >
                          <AlertOctagon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Mark Duplicate</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
