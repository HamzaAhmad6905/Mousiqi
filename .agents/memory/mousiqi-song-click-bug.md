---
name: Mousiqi song click bug — hashId collision + React key
description: Root cause and fix for the "clicking any song plays the first song" bug
---

## Root Cause (two bugs combined)

### Bug 1: hashId collision space too small
`hashId` in `musicService.ts` mapped all JioSaavn string IDs into only 99,000 possible numeric values:
```typescript
return 900000 + (Math.abs(h) % 99000); // BAD — collisions likely
```
Worse: empty externalId (when JioSaavn returns no `song.id`) always produced exactly `900000`:
- `h` starts at 0, loop runs 0 times → `900000 + (0 % 99000)` = `900000` for ALL empty IDs

### Bug 2: React key collision
All song list components used `key={song.id}` with the numeric hash. When multiple songs shared the same id (hash collision), React silently reused the same component instance — clicking any of them fired the event handler of whichever song "won" the duplicate key (usually the first one rendered).

## Fix Applied
1. **`musicService.ts`**: Changed to djb2 variant + unsigned 32-bit range — effectively eliminates collisions. Falls back to `title__artist` seed when `externalId` is empty:
   ```typescript
   function hashId(str: string): number {
     if (!str) return 0;
     let h = 5381;
     for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) ^ str.charCodeAt(i)) | 0;
     return (Math.abs(h) >>> 0) + 900001;
   }
   const idSeed = r.externalId || `${r.title}__${r.artist}`;
   ```
2. **All components**: Changed `key={song.id}` → `key={song.externalId ?? song.id}` in HomepageRows, Charts, BrowseSongs, RisingStarsPage, AIMoodPage, AlbumsPage
3. **Queue building**: Changed `filter(x => x.id !== song.id)` → `filter((_, j) => j !== i)` (index-based) to avoid inadvertently removing duplicate-ID songs from the queue.

**Why:** ID-based duplicate detection breaks when multiple songs share a numeric hash. Index-based filtering is always correct regardless of IDs.

**How to apply:** Any future list of API songs must use `song.externalId ?? song.id` as the React key, never `song.id` alone.
