import { Router, type Request, type Response } from "express";

const router = Router();

export interface SongRequest {
  id: string;
  title: string;
  artist: string;
  requestedBy: string;
  note: string;
  status: "pending" | "approved" | "rejected";
  createdAt: number;
  updatedAt: number;
}

// In-memory store — persists until server restart
const requests: SongRequest[] = [];

// ── Submit a song request (public) ────────────────────────────────────────────
router.post("/", (req: Request, res: Response) => {
  const { title, artist, requestedBy, note } = req.body as {
    title?: string; artist?: string; requestedBy?: string; note?: string;
  };

  if (!title?.trim() || !artist?.trim()) {
    res.status(400).json({ error: "title and artist are required" });
    return;
  }

  const request: SongRequest = {
    id: `req_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: title.trim(),
    artist: artist.trim(),
    requestedBy: (requestedBy || "Anonymous").trim(),
    note: (note || "").trim(),
    status: "pending",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  requests.unshift(request);
  res.status(201).json({ ok: true, request });
});

// ── List all requests (admin only — requires adminPassword header) ─────────────
router.get("/", (req: Request, res: Response) => {
  const adminPassword = process.env.ADMIN_PASSWORD || "Mousiqi@2026!";
  const token = req.headers["x-admin-token"] as string;
  if (token !== adminPassword) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const status = req.query.status as string | undefined;
  const filtered = status
    ? requests.filter(r => r.status === status)
    : requests;

  res.json({ requests: filtered, total: requests.length });
});

// ── Update request status (admin only) ────────────────────────────────────────
router.patch("/:id", (req: Request, res: Response) => {
  const adminPassword = process.env.ADMIN_PASSWORD || "Mousiqi@2026!";
  const token = req.headers["x-admin-token"] as string;
  if (token !== adminPassword) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const { status } = req.body as { status?: string };
  if (!status || !["approved", "rejected", "pending"].includes(status)) {
    res.status(400).json({ error: "status must be approved, rejected, or pending" });
    return;
  }

  const idx = requests.findIndex(r => r.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: "Request not found" });
    return;
  }

  requests[idx] = { ...requests[idx], status: status as SongRequest["status"], updatedAt: Date.now() };
  res.json({ ok: true, request: requests[idx] });
});

// ── Delete a request (admin only) ─────────────────────────────────────────────
router.delete("/:id", (req: Request, res: Response) => {
  const adminPassword = process.env.ADMIN_PASSWORD || "Mousiqi@2026!";
  const token = req.headers["x-admin-token"] as string;
  if (token !== adminPassword) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const idx = requests.findIndex(r => r.id === req.params.id);
  if (idx === -1) { res.status(404).json({ error: "Request not found" }); return; }

  requests.splice(idx, 1);
  res.json({ ok: true });
});

export default router;
