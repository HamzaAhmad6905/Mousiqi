---
name: Mousiqi architecture
description: Key layout, context, and component decisions for the Mousiqi music streaming app
---

## Layout (App.tsx)
CSS Grid: `240px sidebar | 1fr main` / `1fr content | 88px player`. All in one `100vh` container with `overflow: hidden`. Main column uses `overflowY: auto` (class `main-scroll`) for scrollable content. Player spans both columns via `gridColumn: 1 / span 2`.

**Why:** Keeps player permanently pinned at bottom; sidebar never scrolls; content scrolls independently.

## Contexts
- `PlayerContext` — wraps AudioEngine singleton; exposes play/pause/volume/queue/shuffle/repeat/liked songs
- `UserContext` — tracks isLoggedIn, playlists, history, XP/level/streak/badges (12 defs)

**Import ordering gotcha:** `useUser as useUserCtx` is imported at the bottom of App.tsx (after `UserTopBar` is defined) to avoid a circular reference issue. Do NOT move this import to the top of the file.

## AudioEngine
Singleton at `src/audio/AudioEngine.ts`. Uses Web Audio API synthesis — genre-based layered sound. No external audio files needed.

## Page navigation
`type Page = "home" | "browse" | "library" | "profile" | "ai-mood" | "playlist"`. State managed in App.tsx, passed to Sidebar. PlaylistPage receives `activePlaylist` (a `Playlist` object). AI Mood is pure local keyword→genre mapping — no external API.

## MusicPlayer props
`MusicPlayer` requires `onExpand` and `onShare` props from App.tsx. These open `ExpandedPlayer` overlay and `ShareModal` respectively.

## Mobile
Sidebar hidden via CSS media query (`@media (max-width: 768px)`). A hamburger toggle in the top bar opens it as a fixed overlay. Player right controls hidden on <600px.

## No backend
Everything is local React state. No server calls, no database. Auth is UI-only mock.
