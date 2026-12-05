# Zero Hour Hackathon 2027 — Official Platform

Official full-stack web application and verification platform for **Zero Hour Hackathon 2027**, co-organised by **Axiom Secure Crafts (ASC)** and **Sri Vijay Vidyalaya College of Arts and Science** on **08 January 2027 (9:30 AM – 4:00 PM IST)**.

## Key Architecture
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Motion, Lucide React, Sora / DM Sans / IBM Plex Mono fonts.
- **Configuration**: Single source of truth in `src/config.ts` (`EVENT_NAME`, `FEE_PER_HEAD = 250`, `TEAM_MIN = 2`, `TEAM_MAX = 4`, `PARTICIPANT_CAP = 500`, `FINALISTS = 20`, `TEAM_ID_PREFIX = "ZH-2027-"`).
- **Backend**: Google AI Studio Firebase Integration — Firebase Authentication (Google Sign-In), Cloud Firestore, and hardened `firestore.rules`.
- **Public Website Routes**: `/`, `/about`, `/themes`, `/challenges`, `/schedule`, `/rules`, `/register`, `/faq`, `/contact`, `/legal` (`#privacy`, `#terms`, `#conduct`, `#rules`).
- **Restricted Organiser Portals** (excluded from public nav/footer):
  - `/staff` — ASC Staff & Admin Screening, sequential Team ID (`ZH-2027-###`) issuance, Finalist shortlist (`<= 20`), Email Queue (`mailto:` + manual `Dispatched` tracking), Schedule Editor, Role Access management, CSV Export, Demo data tools.
  - `/college` — Sri Vijay Vidyalaya College Payment Verification (`₹250 / head`), Duplicate UTR alerts, compressed JPEG receipt/ID inspection, CSV fee reconciliation.

## Local Development
```bash
npm install
npm run lint
npm run build
npm run dev
```

See `docs/deployment.md`, `docs/security.md`, and `docs/testing-log.md` for operational details.
