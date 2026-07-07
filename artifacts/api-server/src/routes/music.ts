import { Router } from "express";
import CryptoJS from "crypto-js";
import type { Request, Response } from "express";

const router = Router();

const JIOSAAVN_BASE = "https://www.jiosaavn.com/api.php";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

// ── SSRF protection — only proxy audio from trusted CDN domains ──────────────
const STREAM_HOSTS_ALLOWLIST = [
  "saavncdn.com", "saavn.com", "jio.com", "dzcdn.net", "deezer.com",
];
function isAllowedStreamHost(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    if (protocol !== "https:") return false;
    return STREAM_HOSTS_ALLOWLIST.some(
      h => hostname === h || hostname.endsWith(`.${h}`)
    );
  } catch { return false; }
}

// ── JioSaavn decryption ──────────────────────────────────────────────────────
function decryptUrl(enc: string): string {
  try {
    const key = CryptoJS.enc.Utf8.parse("38346591");
    const ciphertext = CryptoJS.enc.Base64.parse(enc);
    const cipherParams = CryptoJS.lib.CipherParams.create({ ciphertext });
    const decrypted = CryptoJS.DES.decrypt(cipherParams, key, {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.NoPadding,
    });
    return decrypted.toString(CryptoJS.enc.Utf8).replace(/\0+$/g, "").trim();
  } catch {
    return "";
  }
}

// ── JioSaavn API fetcher ─────────────────────────────────────────────────────
async function saavnFetch(
  call: string,
  params: Record<string, string>
): Promise<unknown> {
  const url = new URL(JIOSAAVN_BASE);
  url.searchParams.set("__call", call);
  url.searchParams.set("_format", "json");
  url.searchParams.set("_marker", "0");
  url.searchParams.set("api_version", "4");
  url.searchParams.set("ctx", "web6dot0");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url.toString(), {
    headers: { "User-Agent": UA, Accept: "application/json" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`JioSaavn ${res.status}`);
  return res.json();
}

// ── Genre / colour maps ──────────────────────────────────────────────────────
const LANG_GENRE: Record<string, string> = {
  hindi: "Bollywood", punjabi: "Bollywood", bengali: "Bollywood",
  tamil: "Bollywood", telugu: "Bollywood", kannada: "Bollywood",
  marathi: "Bollywood", rajasthani: "Bollywood", urdu: "Bollywood",
  english: "Pop", spanish: "Latin", korean: "K-Pop",
  japanese: "J-Pop", arabic: "Pop", french: "Pop", portuguese: "Pop",
};

const GENRE_COLORS: Record<string, string> = {
  Pop: "#a855f7", "Hip-Hop": "#f59e0b", "R&B": "#ec4899",
  Electronic: "#3b82f6", Rock: "#ef4444", Latin: "#10b981",
  Jazz: "#6366f1", Classical: "#8b5cf6", Bollywood: "#f97316",
  "K-Pop": "#06b6d4", Reggaeton: "#84cc16", "J-Pop": "#e879f9",
  Afropop: "#fbbf24", Indie: "#a78bfa",
};

function colorForGenre(g: string): string { return GENRE_COLORS[g] ?? "#6366f1"; }
function saavnImage(img: string): string {
  if (!img) return "";
  return img.replace(/50x50|150x150/g, "500x500").replace(/^http:\/\//, "https://");
}
function fmtDur(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

type NormalizedSong = Record<string, unknown>;

// ── Normalizers ──────────────────────────────────────────────────────────────
function normalizeSaavn(song: Record<string, unknown>): NormalizedSong | null {
  try {
    const info = (song.more_info ?? {}) as Record<string, unknown>;
    const enc = (info.encrypted_media_url as string) ?? "";
    if (!enc) return null;

    const dec = decryptUrl(enc);
    const streamable = !!(dec && dec.length > 5);
    const finalUrl = streamable ? dec.replace(/_96(\.\w+)$/, "_160$1") : "";
    const sid = (song.id as string) ?? "";

    const lang = ((song.language as string) ?? "").toLowerCase();
    const genre = LANG_GENRE[lang] ?? "Pop";
    const durationSec = parseInt((info.duration as string) ?? "0", 10);

    return {
      externalId: sid,
      source: "jiosaavn",
      title: ((song.title as string) ?? "")
        .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;/g, "'"),
      artist: (() => {
        const artistMap = info.artistMap as Record<string, unknown> | undefined;
        const fromMap =
          ((artistMap?.primary_artists as Array<{ name: string }>) ?? [])[0]?.name ?? "";
        if (fromMap) return fromMap.replace(/&amp;/g, "&").trim();
        const flat =
          (info.primary_artists as string) ?? (song.primary_artists as string) ?? "";
        if (flat) return flat.replace(/&amp;/g, "&").split(",")[0].trim();
        const sub = (song.subtitle as string) ?? "";
        return sub.split(" - ")[0].replace(/&amp;/g, "&").trim();
      })(),
      album: ((info.album as string) ?? "").replace(/&amp;/g, "&"),
      durationSec,
      duration: fmtDur(durationSec),
      imageUrl: saavnImage((song.image as string) ?? ""),
      // Include songId in the URL so the stream route can log it (Fix 1)
      streamUrl: streamable
        ? `/api/music/stream?url=${encodeURIComponent(finalUrl)}&sid=${encodeURIComponent(sid)}`
        : "",
      streamable,
      language: lang,
      genre,
      color: colorForGenre(genre),
      year: parseInt((info.release_date as string) ?? "2023", 10) || 2023,
      lyricsId: (info.lyrics_id as string) ?? null,
      hasLyrics: info.has_lyrics === "true",
    };
  } catch {
    return null;
  }
}

function normalizeDeezer(track: Record<string, unknown>): NormalizedSong {
  const artist = (track.artist as Record<string, unknown>) ?? {};
  const album = (track.album as Record<string, unknown>) ?? {};
  const preview = (track.preview as string) ?? "";
  const durationSec = (track.duration as number) ?? 30;
  const sid = `dz_${String(track.id ?? "")}`;
  return {
    externalId: sid,
    source: "deezer",
    title: (track.title as string) ?? "",
    artist: (artist.name as string) ?? "",
    album: (album.title as string) ?? "",
    durationSec,
    duration: fmtDur(durationSec),
    imageUrl: (album.cover_medium as string) ?? "",
    streamUrl: preview
      ? `/api/music/stream?url=${encodeURIComponent(preview)}&sid=${encodeURIComponent(sid)}`
      : "",
    streamable: false, // Deezer = 30 s preview only
    language: "english",
    genre: "Pop",
    color: "#a855f7",
    year: 2023,
    lyricsId: null,
    hasLyrics: false,
  };
}

// ── Artist-specific search with name filtering ────────────────────────────────
// Prevents ambient/cover tracks (e.g. "atif aslam" by Ambient Aura) from
// polluting results by requiring the song's artist field to contain a keyword
// extracted from the query.
async function searchByArtist(artistName: string, limit = 8): Promise<NormalizedSong[]> {
  try {
    const data = await saavnFetch("search.getResults", {
      q: artistName,
      n: String(limit * 3), // fetch extra to have room after filtering
      p: "1",
    });
    const items = ((data as Record<string, unknown>).results ?? []) as Record<string, unknown>[];
    const normalized = items.map(normalizeSaavn).filter(Boolean) as NormalizedSong[];
    const artistLower = artistName.toLowerCase();
    // Keywords: words in the artist name with >3 chars (e.g. "The Weeknd" → ["weeknd"])
    const keywords = artistLower.split(" ").filter(w => w.length > 3);

    const filtered = normalized.filter(s => {
      const sArtist = (s.artist as string).toLowerCase();
      if (keywords.length === 0) {
        // Short name (e.g. "BTS"): require the artist field to contain the exact name
        return sArtist.includes(artistLower);
      }
      return keywords.some(kw => sArtist.includes(kw));
    });

    // Fallback: if filtering is too aggressive, return top unfiltered results
    return (filtered.length >= 2 ? filtered : normalized).slice(0, limit);
  } catch {
    return [];
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// Routes
// ══════════════════════════════════════════════════════════════════════════════

// ── Search ───────────────────────────────────────────────────────────────────
router.get("/search", async (req: Request, res: Response) => {
  const q = ((req.query.q as string) ?? "").trim();
  const limit = Math.min(parseInt((req.query.limit as string) ?? "20", 10), 50);
  if (!q) { res.json({ results: [] }); return; }

  let results: NormalizedSong[] = [];
  try {
    const data = (await saavnFetch("search.getResults", {
      q, n: String(limit), p: "1",
    })) as Record<string, unknown>;
    const songs = (data.results ?? []) as Record<string, unknown>[];
    results = songs.map(normalizeSaavn).filter(Boolean) as NormalizedSong[];
  } catch { /* JioSaavn failed — fall through to Deezer */ }

  if (results.length < 5) {
    try {
      const dz = await fetch(
        `https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=${limit}`,
        { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(6000) }
      );
      if (dz.ok) {
        const dzData = (await dz.json()) as Record<string, unknown>;
        const dzSongs = ((dzData.data ?? []) as Record<string, unknown>[])
          .map(normalizeDeezer)
          .filter(t => t.streamUrl);
        const saavnTitles = new Set(results.map(r => (r.title as string).toLowerCase()));
        const unique = dzSongs.filter(t => !saavnTitles.has((t.title as string).toLowerCase()));
        results = [...results, ...unique].slice(0, limit);
      }
    } catch { /* Deezer also failed */ }
  }

  res.json({ results });
});

// ── Single song ───────────────────────────────────────────────────────────────
router.get("/song", async (req: Request, res: Response) => {
  const id = req.query.id as string;
  if (!id) { res.status(400).json({ error: "id required" }); return; }
  try {
    const data = (await saavnFetch("song.getDetails", { pids: id })) as Record<string, unknown>;
    const songs = Object.values(data) as Record<string, unknown>[];
    const normalized = songs.map(normalizeSaavn).filter(Boolean);
    res.json({ song: normalized[0] ?? null });
  } catch {
    res.status(502).json({ error: "Failed to fetch song" });
  }
});

// ── Homepage ──────────────────────────────────────────────────────────────────
router.get("/homepage", async (_req: Request, res: Response) => {
  const normalizeBatch = (settled: PromiseSettledResult<unknown>): NormalizedSong[] => {
    if (settled.status !== "fulfilled") return [];
    const data = settled.value as Record<string, unknown>;
    return ((data.results ?? []) as Record<string, unknown>[])
      .map(normalizeSaavn).filter(Boolean) as NormalizedSong[];
  };

  const [trendingRes, newRelRes] = await Promise.allSettled([
    saavnFetch("search.getResults", { q: "top english hits", n: "20", p: "1" }),
    saavnFetch("search.getResults", { q: "bollywood hits", n: "20", p: "1" }),
  ]);

  const trending = normalizeBatch(trendingRes);
  const newReleases = normalizeBatch(newRelRes);
  const artistMap = new Map<string, NormalizedSong>();
  for (const song of [...trending, ...newReleases]) {
    const artist = song.artist as string;
    if (artist && !artistMap.has(artist)) artistMap.set(artist, song);
  }

  res.json({
    trending: trending.slice(0, 15),
    newReleases: newReleases.slice(0, 15),
    topArtists: Array.from(artistMap.values()).slice(0, 12),
  });
});

// ── Urdu hits (Fix 2) ─────────────────────────────────────────────────────────
router.get("/urdu", async (_req: Request, res: Response) => {
  try {
    const data = (await saavnFetch("search.getResults", {
      q: "urdu hits songs",
      n: "40",
      p: "1",
    })) as Record<string, unknown>;
    const songs = ((data.results ?? []) as Record<string, unknown>[])
      .map(normalizeSaavn).filter(Boolean);
    res.json({ results: songs });
  } catch {
    res.json({ results: [] });
  }
});

// ── Pakistani artists (Fix 2) ──────────────────────────────────────────────────
// Uses searchByArtist so only songs actually BY these artists appear (not covers)
const PAKISTAN_ARTISTS = [
  "Atif Aslam", "Rahat Fateh Ali Khan", "Ali Zafar", "Momina Mustehsan",
  "Asim Azhar", "Aima Baig", "Bilal Saeed", "Young Stunners",
];
router.get("/pakistani", async (_req: Request, res: Response) => {
  const batches = await Promise.all(PAKISTAN_ARTISTS.map(a => searchByArtist(a, 6)));
  const seen = new Set<string>();
  const songs: NormalizedSong[] = [];
  for (const batch of batches) {
    for (const s of batch) {
      const key = `${String(s.title).toLowerCase()}|${String(s.artist).toLowerCase()}`;
      if (!seen.has(key)) { seen.add(key); songs.push(s); }
    }
  }
  res.json({ results: songs.slice(0, 40) });
});

// ── Global / Western hits (Fix 2) — JioSaavn (Deezer geo-blocked on server) ─
const GLOBAL_ARTISTS = [
  "Taylor Swift", "The Weeknd", "Ed Sheeran", "Dua Lipa",
  "Billie Eilish", "Bad Bunny", "BTS", "Sabrina Carpenter", "Drake",
];
router.get("/global", async (_req: Request, res: Response) => {
  const batches = await Promise.all(GLOBAL_ARTISTS.map(a => searchByArtist(a, 5)));
  const seen = new Set<string>();
  const songs: NormalizedSong[] = [];
  for (const batch of batches) {
    for (const s of batch) {
      const key = `${String(s.title).toLowerCase()}|${String(s.artist).toLowerCase()}`;
      if (!seen.has(key)) { seen.add(key); songs.push(s); }
    }
  }
  res.json({ results: songs.slice(0, 40) });
});

// ── Stream proxy ──────────────────────────────────────────────────────────────
router.get("/stream", async (req: Request, res: Response) => {
  const rawUrl = req.query.url as string;
  const sid = req.query.sid as string | undefined; // song ID for logging (Fix 1)
  if (!rawUrl) { res.status(400).json({ error: "url required" }); return; }
  const targetUrl = decodeURIComponent(rawUrl);

  // SSRF protection
  if (!isAllowedStreamHost(targetUrl)) {
    console.warn(`[stream] blocked non-allowlisted host: ${targetUrl.slice(0, 80)}`);
    res.status(403).json({ error: "forbidden" });
    return;
  }

  try {
    const reqHeaders: Record<string, string> = { "User-Agent": UA };
    const rangeHeader = req.headers.range;
    if (rangeHeader) reqHeaders["Range"] = rangeHeader;

    // HEAD check on initial (non-range) requests — catch dead CDN URLs early
    if (!rangeHeader) {
      try {
        const head = await fetch(targetUrl, {
          method: "HEAD",
          headers: { "User-Agent": UA },
          signal: AbortSignal.timeout(6000),
          redirect: "follow",
        });
        // Re-validate final URL after redirects (SSRF: redirect bypass protection)
        if (!isAllowedStreamHost(head.url)) {
          console.warn(`[stream] redirect to non-allowlisted host blocked: ${head.url.slice(0, 80)}`);
          res.status(403).json({ error: "forbidden" });
          return;
        }
        if (head.status === 403 || head.status === 404) {
          console.warn(`[stream] HEAD check failed ${head.status} sid=${sid ?? "-"}`);
          res.status(404).json({ error: "stream_unavailable" });
          return;
        }
      } catch {
        /* HEAD timed out — try GET anyway */
      }
      // Log after HEAD confirms the URL is reachable (Fix 1)
      try {
        const h = new URL(targetUrl).hostname;
        console.log(`[stream] sid=${sid ?? "-"} host=${h}`);
      } catch { /* ignore */ }
    }

    const upstream = await fetch(targetUrl, {
      headers: reqHeaders,
      signal: AbortSignal.timeout(120_000),
      redirect: "follow",
    });

    // Re-validate final URL after redirects (SSRF: redirect bypass protection)
    if (!isAllowedStreamHost(upstream.url)) {
      console.warn(`[stream] GET redirect to non-allowlisted host: ${upstream.url.slice(0, 80)}`);
      if (!res.headersSent) res.status(403).json({ error: "forbidden" });
      return;
    }

    res.status(upstream.status);
    res.setHeader("Content-Type", upstream.headers.get("content-type") ?? "audio/mpeg");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Cache-Control", "no-store");
    const cr = upstream.headers.get("content-range");
    if (cr) res.setHeader("Content-Range", cr);
    const cl = upstream.headers.get("content-length");
    if (cl) res.setHeader("Content-Length", cl);

    if (!upstream.body) { res.end(); return; }

    const reader = upstream.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (res.writableEnded) break;
      res.write(value);
    }
    res.end();
  } catch {
    if (!res.headersSent) res.status(502).json({ error: "stream failed" });
  }
});

// ── Lyrics ────────────────────────────────────────────────────────────────────
router.get("/lyrics", async (req: Request, res: Response) => {
  const id = req.query.id as string;
  if (!id) { res.status(400).json({ error: "id required" }); return; }
  try {
    const data = (await saavnFetch("lyrics.getLyrics", { lyrics_id: id })) as Record<string, unknown>;
    res.json({ lyrics: (data.lyrics as string) ?? "" });
  } catch {
    res.json({ lyrics: "" });
  }
});

// ── Charts — diverse top artists, deduplicated ────────────────────────────────
const CHART_ARTISTS = [
  "Taylor Swift", "The Weeknd", "Ed Sheeran", "Dua Lipa",
  "Billie Eilish", "Drake", "Ariana Grande", "Post Malone",
  "Harry Styles", "Olivia Rodrigo", "Bad Bunny", "Sabrina Carpenter",
  "Bruno Mars", "Lady Gaga", "Justin Bieber", "Adele",
];
router.get("/charts", async (_req: Request, res: Response) => {
  try {
    // Sample 8 random artists for variety each request
    const shuffled = [...CHART_ARTISTS].sort(() => Math.random() - 0.5).slice(0, 8);
    const batches = await Promise.all(shuffled.map(a => searchByArtist(a, 3)));
    const seen = new Set<string>();
    const songs: NormalizedSong[] = [];
    for (const batch of batches) {
      for (const s of batch) {
        const key = `${String(s.title).toLowerCase()}|${String(s.artist).toLowerCase()}`;
        if (!seen.has(key)) { seen.add(key); songs.push(s); }
      }
    }
    res.json({ results: songs.slice(0, 20) });
  } catch {
    res.json({ results: [] });
  }
});

export default router;
