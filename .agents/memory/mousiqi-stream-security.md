---
name: Stream proxy security
description: SSRF protection and artist search quality rules for the Mousiqi stream proxy
---

## SSRF protection in /api/music/stream
The stream proxy must validate the target URL against an allowlist of trusted CDN domains:
- `saavncdn.com`, `saavn.com`, `jio.com` — JioSaavn CDNs
- `dzcdn.net`, `deezer.com` — Deezer CDNs

Validation must happen TWICE:
1. Before the initial request (on the raw `targetUrl`)
2. After `fetch()` resolves (on `response.url`) — because `fetch()` follows redirects by default, and a redirect from an allowlisted host to a non-allowlisted host would bypass the first check

**Why:** An allowlisted CDN could theoretically redirect to an internal metadata endpoint (AWS IMDS, Replit internal services). Always re-validate `upstream.url` after GET and `head.url` after HEAD.

## searchByArtist filtering
When searching for songs by a specific artist, filter results: keep only songs where `song.artist` contains at least one word (>3 chars) from the artist name.

Fallback: if filtering leaves fewer than 2 results, return the top unfiltered results (the artist may be credited differently on the platform).

For short artist names with all words ≤3 chars (e.g. "BTS"): require `song.artist` contains the exact artist string.

**Why:** JioSaavn search by artist name returns cover/tribute/ambient tracks with the artist name as the song title. Raw multiSearch without filtering produces low-quality, irrelevant results.
