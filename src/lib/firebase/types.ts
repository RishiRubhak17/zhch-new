import type { ThemeName } from '@/src/config';

export type PortalRole = 'admin' | 'staff' | 'college';

export type StaffStatus = 'Pending' | 'Approved' | 'Rejected' | 'Hold';
export type PaymentStatus = 'Pending' | 'Approved' | 'Rejected' | 'Duplicate UTR';
export type EmailQueueStatus = 'Queued' | 'Dispatched';

export interface TeamMemberInput {
  name: string;
  college: string;
  collegeId: string;
  email: string;
}

export interface TeamRecord {
  uid: string;
  leadEmail: string;
  teamName: string;
  theme: ThemeName;
  leadName: string;
  leadPhone: string;
  leadCollege: string;
  leadDepartment: string;
  leadYear: string;
  leadCollegeId: string;
  members: TeamMemberInput[]; // 1 to 3 additional members
  memberCount: number; // 2 to 4 total
  abstract: string;
  utrRaw: string;
  utrNormalized: string;
  paymentAmount: number;
  declarationsAccepted: boolean;
  paymentStatus: PaymentStatus;
  staffStatus: StaffStatus;
  teamId: string | null; // ZH-2027-001
  isFinalist: boolean;
  duplicateUtr: boolean;
  duplicateOfUid: string | null;
  rejectionReason: string | null;
  paymentRejectionReason: string | null;
  submissionRef: string;
  demo: boolean;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface ProofRecord {
  id: string;
  teamUid: string;
  kind: 'receipt' | 'member_id';
  memberIndex: number;
  label: string;
  mimeType: 'image/jpeg';
  dataUrl: string;
  byteSize: number;
  createdAt: unknown;
}

export interface EmailQueueRecord {
  id: string;
  teamUid: string;
  teamId: string | null;
  to: string;
  subject: string;
  body: string;
  eventType: 'Approved' | 'Rejected' | 'Hold' | 'Duplicate UTR';
  status: EmailQueueStatus;
  createdBy: string;
  createdAt: unknown;
  dispatchedAt: unknown | null;
  dispatchedBy: string | null;
}

export interface AuditLogRecord {
  id: string;
  actorEmail: string;
  actorRole: PortalRole | 'system';
  teamUid: string;
  teamName: string;
  action: string;
  field: string;
  fromStatus: string;
  toStatus: string;
  reason: string;
  createdAt: unknown;
}

export interface RoleRecord {
  email: string;
  role: PortalRole;
  addedBy: string;
  updatedAt: unknown;
}

export interface PublicSettings {
  participantsRegistered: number;
  registrationOpen: boolean;
  capacity: number;
  feePerHead: number;
  updatedAt?: unknown;
}

export interface EventCounters {
  nextTeamSeq: number;
  finalistsCount: number;
  registrationOpen: boolean;
  capacity: number;
  feePerHead: number;
  updatedAt?: unknown;
}

export interface ScheduleMilestone {
  id: 'registration_opens' | 'registration_closes' | 'submission_deadline' | 'event_venue';
  order: number;
  title: string;
  label: string;
  value: string;
  detail: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface UtrIndexRecord {
  utrNormalized: string;
  teamUid: string;
  createdAt: unknown;
}
