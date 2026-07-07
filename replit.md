# Mousiqi

A premium Spotify-inspired music streaming web app with real Web Audio synthesis, AI Mood DJ, playlists, gamification, and social sharing.

## Run & Operate

- `pnpm --filter @workspace/mousiqi run dev` — run the frontend (auto-assigned PORT)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite 7, no CSS framework (all inline styles)
- Audio: Web Audio API synthesis (no external audio files)
- State: React Context only (no Redux/Zustand)
- API: Express 5 (currently unused by frontend — all local state)

## Where things live

- `artifacts/mousiqi/src/` — React app
  - `App.tsx` — root layout (CSS Grid), page routing, modal state
  - `context/PlayerContext.tsx` — playback state + AudioEngine integration
  - `context/UserContext.tsx` — user/playlists/XP/badges
  - `audio/AudioEngine.ts` — Web Audio API singleton (genre-based synthesis)
  - `data/songs.ts` — 200+ song library with genre/color/duration metadata
  - `components/` — Sidebar, MusicPlayer, ExpandedPlayer, AuthModal, ShareModal, etc.
  - `pages/` — BrowseSongs, LibraryPage, ProfilePage, AIMoodPage, PlaylistPage

## Architecture decisions

- **CSS Grid layout** (240px sidebar | 1fr main / 1fr content | 88px player) with `overflow: hidden` on the container — keeps player pinned, sidebar static, content scrollable.
- **No external audio** — Web Audio API synthesizes sound by genre; every song plays layered tones.
- **`useUser as useUserCtx` import is at the bottom of App.tsx** (after `UserTopBar` component definition) — intentional ordering to avoid circular ref; do NOT move it to the top.
- **AI Mood DJ** uses pure local keyword→genre mapping — no external API required.
- **No backend for frontend** — all auth/playlists/history is React local state (mock).

## Product

- Full-featured music streaming UI: Hero landing, Browse (200+ songs), Library, Playlists, Profile with XP/levels/badges/streak
- Real playback via Web Audio API synthesis with per-genre instrument layering
- AI Mood DJ: type a mood/vibe → get a generated playlist
- Social sharing (WhatsApp, Twitter, LinkedIn, copy link)
- Expanded full-screen player with queue display
- Responsive: sidebar collapses to hamburger on mobile

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- `pnpm run dev` at workspace root does nothing — run individual artifacts via workflow or `pnpm --filter @workspace/<name> run dev`
- AudioEngine is a singleton; PlayerContext manages all audio calls through it
- MusicPlayer requires `onExpand` and `onShare` props — must always be passed from App.tsx
- `useUserCtx` import in App.tsx must stay at the bottom of the file (after `UserTopBar` definition)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
