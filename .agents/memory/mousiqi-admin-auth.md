---
name: Mousiqi Admin & Auth features
description: Admin page, Google OAuth, welcome email, and charts improvements added in July 2026
---

## Admin Page
- Accessible via `window.location.hash === "#admin"` — navigate to `/#admin` in the URL bar
- Frontend: `artifacts/mousiqi/src/pages/AdminPage.tsx` — login form + credential update form
- Backend: `artifacts/api-server/src/routes/admin.ts` — POST /api/admin/verify, POST /api/admin/update-credentials
- Default credentials: username `mousiqi_admin`, password `Mousiqi@2026!`
- Credentials stored in server memory (reset on restart); set ADMIN_USERNAME / ADMIN_PASSWORD env vars for persistence

**Why:** User wanted a secret admin-only page to manage credentials without exposing it via nav.

## Google Sign-In
- Uses Google Identity Services (GSI) SDK loaded dynamically in `AuthModal.tsx`
- Requires `VITE_GOOGLE_CLIENT_ID` env var on the frontend (Vite exposes via `import.meta.env.VITE_*`)
- User must create a Google Cloud project → enable Google Identity API → create OAuth credentials
- On Google sign-in success: calls `parseJwt(credential)` to extract name/email, calls `login()`, then triggers welcome email

**Why:** User wanted real Google/Gmail OAuth, not a fake button.

## Welcome Email
- Backend: `artifacts/api-server/src/routes/auth.ts` — POST /api/auth/welcome-email
- Uses nodemailer with Gmail SMTP
- Requires `GMAIL_APP_PASSWORD` env var (GMAIL_USER defaults to mousiqi.stream@gmail.com)
- If GMAIL_APP_PASSWORD is not set, skips email silently (returns `{ok:true, skipped:true}`)
- Sends HTML branded email on both Google sign-in and email signup when mode === "signup"

**Why:** User wanted auto welcome email from mousiqi.stream@gmail.com on signup.

## Charts Fix
- Old: `Charts.tsx` used `SONGS.slice(0,16)` (static songs, no stream URLs) — caused random playback
- New: Fetches from `/api/music/charts` which calls JioSaavn for real playable songs with artist photos
- Charts route now uses `searchByArtist` for 8 randomly sampled artists from CHART_ARTISTS list (16 total)
- Songs are deduplicated by title+artist, limited to 20 results
- Each `ChartRow` is a separate component so useState (for imgErr) follows React hook rules

## Workflows
- API Server: `PORT=8080 pnpm --filter @workspace/api-server run dev` → port 8080
- Frontend: `PORT=22886 BASE_PATH=/ pnpm --filter @workspace/mousiqi run dev` → port 22886 (webview)
- Both need PORT env var explicitly in the workflow command (not inherited automatically)
