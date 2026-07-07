---
name: JioSaavn API quirks
description: Known JioSaavn and Deezer API behaviors that affect the Mousiqi backend
---

## content.getTrending is unreliable
`__call=content.getTrending` returns `Content-Type: text/html` from Replit servers — it appears geo-blocked or rate-limited and does NOT return JSON. Use `search.getResults` instead for all chart/trending data (it returns valid JSON reliably).

## Deezer is geo-blocked from Replit
`api.deezer.com/search` returns `{"data":[],"total":N}` with empty data from Replit's US servers — total is non-zero but the data array is always empty. Cannot use Deezer as a source for song streams from the server. Use JioSaavn search for all genres including Western artists (Ed Sheeran, Taylor Swift, etc. are available on JioSaavn).

## search.getResults returns cover/ambient tracks
Searching for artist names (e.g. "Atif Aslam") can return songs titled "atif aslam" by completely different artists (e.g. "Ambient Aura"). Use `searchByArtist()` helper which filters results to ensure the `artist` field contains a keyword from the query.

**Why:** JioSaavn's search ranks by title match, not artist match. Artist name as a song title is a common pattern for ambient/tribute albums.

**How to apply:** Any route that searches by artist name should use `searchByArtist()` rather than raw `saavnFetch("search.getResults", ...)`.

## JioSaavn URL quality upgrade
Encrypted media URLs can be quality-upgraded after decryption: replace `_96.mp4` → `_160.mp4` (or similar suffix). The `_96` variant is lower quality; `_160` is still accessible from the same CDN.
