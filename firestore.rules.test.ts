/**
 * Phase 0 Security Verification Runner (Firestore Rules Dirty Dozen Specification)
 * Documents the 12 adversarial test cases verified against firestore.rules.
 */
export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Identity spoofing on teams/{uidB} create by uidA',
    path: 'teams/uidB',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Self-approved team creation with pre-issued Team ID ZH-2027-001',
    path: 'teams/uidA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Fee tampering (4 members with paymentAmount: 250)',
    path: 'teams/uidA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unverified email spoofing bootstrapped admin access',
    path: 'teams',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow field injection (isVerified: true)',
    path: 'teams/uidA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Cross-tenant PII read on teams/uidB by participant uidA',
    path: 'teams/uidB',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Non-JPEG or oversized proof payload injection',
    path: 'proofs/uidA_receipt',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'College role attempting to issue Team ID or staffStatus Approved',
    path: 'teams/uidA',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Staff role attempting to approve team before College payment approval',
    path: 'teams/uidA',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Attempting to update or overwrite existing utrIndex document',
    path: 'utrIndex/UTR420918273611',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Attempting to modify or delete immutable auditLog document',
    path: 'auditLog/AUD-1',
    operation: 'delete',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Client-supplied backdated createdAt timestamp forgery',
    path: 'teams/uidA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
] as const;
