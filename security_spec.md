# Zero Hour Hackathon 2027 — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Verified Identity Binding**: Every team write requires `request.auth != null && request.auth.token.email_verified == true`. A participant can only create `teams/{request.auth.uid}` once, and cannot assign `uid` to another user.
2. **Immutable Participant Core & Fee Integrity**: Once created, `uid`, `leadEmail`, `memberCount`, `utrNormalized`, `paymentAmount` (`== memberCount * 250`), `members`, and `createdAt` cannot be modified by participants or reviewers.
3. **Dual-Approval Sequential Gate**:
   - Participants cannot self-approve (`paymentStatus: 'Pending'`, `staffStatus: 'Pending'` or `'Hold'` on duplicate UTR, `teamId: null`, `isFinalist: false`).
   - College reviewers (`college` role) may only mutate payment fields (`paymentStatus`, `paymentRejectionReason`, `duplicateUtr`, or `staffStatus: 'Hold'` on duplicate). They cannot assign `teamId` or `staffStatus: 'Approved'`.
   - Staff reviewers (`staff` role) may only assign `staffStatus: 'Approved'` or a non-null `teamId` when `existing().paymentStatus == 'Approved'`.
4. **Create-Only UTR Uniqueness Index**: `utrIndex/{utrNormalized}` is strictly create-only (`allow update: if false`), contains no PII, and triggers atomic duplicate cross-flagging (`Duplicate UTR` + `Hold`) if already claimed.
5. **PII & Proof Isolation**: Public queries are strictly limited to `settings/public`, `schedule/*`, and `test/connection`. `teams`, `proofs`, `emailQueue`, and `auditLog` never permit blanket signed-in reads.
6. **Append-Only Audit Trail**: `auditLog` forbids `update` and `delete`.

## 2. The "Dirty Dozen" Payloads (Expected Result: `PERMISSION_DENIED`)
1. **Identity Spoofing on Team Create**: Authenticated user `uidA` attempts to create `teams/uidB` with `uid: "uidB"`.
2. **Self-Assigned Team ID & Pre-Approval**: Authenticated user `uidA` creates `teams/uidA` with `staffStatus: "Approved"`, `paymentStatus: "Approved"`, `teamId: "ZH-2027-001"`.
3. **Fee Tampering**: Authenticated user creates `teams/uidA` with `memberCount: 4` and `paymentAmount: 250` (instead of `1000`).
4. **Unverified Email Admin Spoof**: Token with `email: "syntaxsirius13@gmail.com"` and `email_verified: false` tries to list `teams` or write `roles`.
5. **Shadow / Ghost Field Injection**: Authenticated user creates `teams/uidA` with extra field `isVerified: true` or `bypassCap: true`.
6. **PII Cross-Tenant Read**: Authenticated participant `uidA` attempts `get` on `teams/uidB` or `list` on `teams` without a portal role.
7. **Proof Oversize / Non-JPEG Injection**: Authenticated user attempts to create `proofs/uidA_receipt` with `dataUrl` exceeding `350000` bytes or `text/html` MIME prefix.
8. **College Reviewer Bypassing Staff Approval**: College role attempts to update `teams/uidA` setting `staffStatus: "Approved"` or `teamId: "ZH-2027-099"`.
9. **Staff Premature Team ID Issuance**: Staff role attempts to update `teams/uidA` setting `staffStatus: "Approved"` when `paymentStatus` is still `"Pending"`.
10. **UTR Index Overwrite**: User `uidB` attempts `update` or `set` overwrite on existing `utrIndex/UTR420918273611`.
11. **Audit Log Tampering**: Staff or College role attempts `update` or `delete` on `auditLog/AUD-1`.
12. **Client Timestamp Forgery**: Authenticated user creates `teams/uidA` with backdated `createdAt: new Date('2020-01-01')` instead of `request.time`.
