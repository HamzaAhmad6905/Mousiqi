import { Router, type Request, type Response } from "express";
import { validateToken } from "./adminAuth.js";

const router = Router();

interface SongOverride {
  title?: string;
  artist?: string;
  album?: string;
  duration?: string;
  durationSec?: number;
  genre?: string;
  year?: number;
  color?: string;
  plays?: string;
  language?: string;
  imageUrl?: string;
  isRisingStar?: boolean;
}

interface AdminSong extends Required<Omit<SongOverride, "language" | "imageUrl" | "isRisingStar">> {
  id: number;
  language?: string;
  imageUrl?: string;
  isRisingStar?: boolean;
}

// ── In-memory store ──────────────────────────────────────────────────────────
const overrides = new Map<number, SongOverride>();
const deletedIds = new Set<number>();
const addedSongs: AdminSong[] = [];
let nextId = 10000;

// ── GET /api/songs/overrides — public; frontend merges this with songs.ts ────
router.get("/overrides", (_req: Request, res: Response) => {
  const overridesObj: Record<string, SongOverride> = {};
  overrides.forEach((v, k) => { overridesObj[String(k)] = v; });
  res.json({ overrides: overridesObj, deleted: [...deletedIds], added: addedSongs });
});

// ── GET /api/songs — admin: returns current store state ──────────────────────
router.get("/", (req: Request, res: Response) => {
  const token = req.headers["x-admin-token"] as string;
  if (!validateToken(token)) { res.status(401).json({ error: "Unauthorized" }); return; }
  const overridesObj: Record<string, SongOverride> = {};
  overrides.forEach((v, k) => { overridesObj[String(k)] = v; });
  res.json({ overrides: overridesObj, deleted: [...deletedIds], added: addedSongs });
});

// ── POST /api/songs — admin: add new song ────────────────────────────────────
router.post("/", (req: Request, res: Response) => {
  const token = req.headers["x-admin-token"] as string;
  if (!validateToken(token)) { res.status(401).json({ error: "Unauthorized" }); return; }

  const body = req.body as Partial<AdminSong>;
  if (!body.title?.trim() || !body.artist?.trim() || !body.genre?.trim()) {
    res.status(400).json({ error: "title, artist, and genre are required" });
    return;
  }

  const song: AdminSong = {
    id: nextId++,
    title: body.title.trim(),
    artist: body.artist.trim(),
    album: body.album?.trim() || body.title.trim(),
    duration: body.duration || "3:30",
    durationSec: typeof body.durationSec === "number" ? body.durationSec : 210,
    genre: body.genre.trim(),
    year: typeof body.year === "number" ? body.year : new Date().getFullYear(),
    color: body.color || "#a855f7",
    plays: body.plays || "0",
    language: body.language,
    imageUrl: body.imageUrl,
    isRisingStar: body.isRisingStar ?? false,
  };

  addedSongs.push(song);
  res.status(201).json({ ok: true, song });
});

// ── PUT /api/songs/:id — admin: update/override a song ───────────────────────
router.put("/:id", (req: Request, res: Response) => {
  const token = req.headers["x-admin-token"] as string;
  if (!validateToken(token)) { res.status(401).json({ error: "Unauthorized" }); return; }

  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid song id" }); return; }

  const body = req.body as SongOverride;

  // Admin-added song (id ≥ 10000) — update the entry directly
  if (id >= 10000) {
    const idx = addedSongs.findIndex(s => s.id === id);
    if (idx === -1) { res.status(404).json({ error: "Song not found" }); return; }
    addedSongs[idx] = { ...addedSongs[idx], ...body, id };
    res.json({ ok: true, song: addedSongs[idx] });
    return;
  }

  // Static song — store override (merged with any existing)
  const existing = overrides.get(id) || {};
  const updated = { ...existing, ...body };
  overrides.set(id, updated);
  res.json({ ok: true, override: updated });
});

// ── DELETE /api/songs/:id — admin: remove song ───────────────────────────────
router.delete("/:id", (req: Request, res: Response) => {
  const token = req.headers["x-admin-token"] as string;
  if (!validateToken(token)) { res.status(401).json({ error: "Unauthorized" }); return; }

  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid song id" }); return; }

  if (id >= 10000) {
    const idx = addedSongs.findIndex(s => s.id === id);
    if (idx !== -1) addedSongs.splice(idx, 1);
  } else {
    deletedIds.add(id);
    overrides.delete(id); // Clean up any override too
  }

  res.json({ ok: true });
});

export default router;
