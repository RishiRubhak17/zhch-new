# Zero Hour Hackathon 2027 — Deployment Guide

## 1. Prerequisites
- Firebase project provisioned (`firebase-applet-config.json` present in repository root).
- Firebase Authentication enabled with **Google Sign-In**.
- Cloud Firestore database provisioned and `firestore.rules` deployed.

## 2. Environment Variables
Define non-secret client configuration in `.env` (refer to `.env.example`):
- `VITE_OWNER_EMAIL` — Primary owner Google account granted initial `admin` access in `roles/{email}` and bootstrapped in `firestore.rules`.

## 3. Manual Post-Build Checklist
1. Open **Firebase Console -> Authentication -> Sign-in method** and ensure **Google** is enabled.
2. Add your production domain under **Authentication -> Settings -> Authorized domains**.
3. Sign in once as the `OWNER_EMAIL` at `/staff` to initialize `roles/{ownerEmail}` (`role: "admin"`), then add Staff (`staff`) and College (`college`) Google emails in the **Access & Demo Data** tab.
4. Use the **Schedule & Window** tab in `/staff` to publish confirmed registration dates and campus venue details.
5. Build for production:
```bash
npm run lint
npm run build
```
