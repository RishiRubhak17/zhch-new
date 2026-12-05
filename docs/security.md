# Zero Hour Hackathon 2027 — Security Architecture

## Authentication & Role Isolation
- All participant registration writes and organiser portal actions require a verified Google account (`request.auth != null && request.auth.token.email_verified == true`).
- Portal permissions are stored in `roles/{emailLower}` (`admin`, `staff`, `college`) and enforced strictly server-side by `firestore.rules`.
- `syntaxsirius13@gmail.com` (`OWNER_EMAIL`) is bootstrapped as `admin` in `firestore.rules`.

## Data Integrity & Transaction Guarantees
- **Capacity & Fee Enforcement**: Registration validates `2–4` members, `paymentAmount === memberCount * 250`, and `participantsRegistered + memberCount <= 500` atomically inside a Firestore `runTransaction`.
- **Duplicate UTR Detection**: `utrIndex/{utrNormalized}` is strictly create-only and contains no PII. Duplicate UTR submissions save the team and atomically flag both involved teams as `paymentStatus: 'Duplicate UTR'` and `staffStatus: 'Hold'`.
- **Sequential Team ID Gate**: `staff` can only set `staffStatus: 'Approved'` and issue `ZH-2027-###` after `paymentStatus == 'Approved'` has been verified by `college`.
- **Proof Isolation**: Payment receipts and member college ID cards are compressed client-side to JPEG (`<= 150 KB`, max `1280px`) and stored in top-level `proofs/{proofId}`, readable only by the owning lead or authorised portal reviewers and loaded on demand when a detail drawer opens.
- **Audit Trail**: `auditLog` is strictly append-only (`update` and `delete` denied).

See `security_spec.md` and `firestore.rules` for full schema validation and security rules.
