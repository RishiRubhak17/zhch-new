import { AlertOctagon, Check, Clock, Mail, PauseCircle, Sparkles, X } from 'lucide-react';
import type { EmailQueueStatus, PaymentStatus, StaffStatus } from '@/src/lib/firebase/types';

export function StaffStatusBadge({ status }: { status: StaffStatus }) {
  switch (status) {
    case 'Approved':
      return (
        <span className="inline-flex items-center gap-1.5 border border-[#16A34A]/60 bg-[#16A34A]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#4ADE80]">
          <Check className="h-3 w-3" aria-hidden="true" />
          <span>Approved</span>
        </span>
      );
    case 'Rejected':
      return (
        <span className="inline-flex items-center gap-1.5 border border-[#DC2626]/60 bg-[#DC2626]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#FCA5A5]">
          <X className="h-3 w-3" aria-hidden="true" />
          <span>Rejected</span>
        </span>
      );
    case 'Hold':
      return (
        <span className="inline-flex items-center gap-1.5 border border-[#DC2626]/60 bg-[#DC2626]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#FCA5A5]">
          <PauseCircle className="h-3 w-3" aria-hidden="true" />
          <span>Hold</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 border border-[#D97706]/60 bg-[#D97706]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#FBBF24]">
          <Clock className="h-3 w-3" aria-hidden="true" />
          <span>Pending</span>
        </span>
      );
  }
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  switch (status) {
    case 'Approved':
      return (
        <span className="inline-flex items-center gap-1.5 border border-[#16A34A]/60 bg-[#16A34A]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#4ADE80]">
          <Check className="h-3 w-3" aria-hidden="true" />
          <span>Approved</span>
        </span>
      );
    case 'Rejected':
      return (
        <span className="inline-flex items-center gap-1.5 border border-[#DC2626]/60 bg-[#DC2626]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#FCA5A5]">
          <X className="h-3 w-3" aria-hidden="true" />
          <span>Rejected</span>
        </span>
      );
    case 'Duplicate UTR':
      return (
        <span className="inline-flex items-center gap-1.5 border border-[#DC2626]/70 bg-[#DC2626]/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#FCA5A5]">
          <AlertOctagon className="h-3 w-3" aria-hidden="true" />
          <span>Duplicate UTR</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 border border-[#D97706]/60 bg-[#D97706]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#FBBF24]">
          <Clock className="h-3 w-3" aria-hidden="true" />
          <span>Pending</span>
        </span>
      );
  }
}

export function EmailQueueBadge({ status }: { status: EmailQueueStatus | null }) {
  if (!status) {
    return <span className="font-mono text-[11px] text-[#B8B5CC]">—</span>;
  }
  if (status === 'Dispatched') {
    return (
      <span className="inline-flex items-center gap-1.5 border border-[#16A34A]/60 bg-[#16A34A]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#4ADE80]">
        <Check className="h-3 w-3" aria-hidden="true" />
        <span>Dispatched</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 border border-[#D97706]/60 bg-[#D97706]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#FBBF24]">
      <Mail className="h-3 w-3" aria-hidden="true" />
      <span>Queued</span>
    </span>
  );
}

export function FinalistBadge() {
  return (
    <span className="inline-flex items-center gap-1 border border-[#C084FC]/60 bg-[#1A1138] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#C084FC]">
      <Sparkles className="h-3 w-3" aria-hidden="true" />
      <span>FINALIST</span>
    </span>
  );
}
