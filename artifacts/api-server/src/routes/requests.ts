import { Router, type Request, type Response, type NextFunction } from "express";
import multer, { type MulterError } from "multer";
import nodemailer from "nodemailer";
import { validateToken } from "./adminAuth.js";

const router = Router();

export interface SongRequest {
  id: string;
  title: string;
  artist: string;
  requestedBy: string;
  note: string;
  fileName?: string;
  fileSize?: number;
  fileMime?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: number;
  updatedAt: number;
}

// ── Multer: memory storage, 25 MB limit, audio/video only ────────────────────
const MAX_MB = 25;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("audio/") || file.mimetype.startsWith("video/")) {
      cb(null, true);
    } else {
      cb(new Error("Only audio and video files are accepted"));
    }
  },
});

// In-memory store — persists until server restart
const requests: SongRequest[] = [];

// ── HTML escaping for safe email interpolation ───────────────────────────────
function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ── Email notification to mousiqi.stream@gmail.com ──────────────────────────
function getTransporter(): ReturnType<typeof nodemailer.createTransport> | null {
  const pass = process.env.GMAIL_APP_PASSWORD || "";
  if (!pass) return null;
  const user = process.env.GMAIL_USER || "mousiqi.stream@gmail.com";
  return nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
}

async function sendRequestNotification(
  req: SongRequest,
  file?: Express.Multer.File
): Promise<void> {
  const transporter = getTransporter();
  if (!transporter) {
    console.info("[requests] GMAIL_APP_PASSWORD not set — skipping email notification");
    return;
  }

  const attachments = file
    ? [{ filename: file.originalname, content: file.buffer, contentType: file.mimetype }]
    : [];

  const fileLine = file
    ? `<tr>
        <td style="padding:8px 0;color:rgba(0,0,0,0.5);width:140px">Attachment</td>
        <td style="padding:8px 0">📎 ${esc(file.originalname)} (${(file.size / 1024 / 1024).toFixed(1)} MB)</td>
       </tr>`
    : "";

  const noteLine = req.note
    ? `<tr>
        <td style="padding:8px 0;color:rgba(0,0,0,0.5)">Note</td>
        <td style="padding:8px 0;font-style:italic">"${esc(req.note)}"</td>
       </tr>`
    : "";

  // Subject uses plain-text; strip any HTML angle brackets just in case
  const safeTitle = req.title.replace(/[<>]/g, "");
  const safeArtist = req.artist.replace(/[<>]/g, "");

  await transporter.sendMail({
    from: `"Mousiqi Requests" <mousiqi.stream@gmail.com>`,
    to: "mousiqi.stream@gmail.com",
    subject: `New Song Request: "${safeTitle}" by ${safeArtist}`,
    html: `
<!DOCTYPE html>
<html><head><meta charset="utf-8"/></head>
<body style="margin:0;padding:0;background:#f4f4f8;font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:540px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.1);">
    <div style="background:linear-gradient(135deg,#a855f7,#ec4899);padding:28px 32px;">
      <h1 style="margin:0;color:#fff;font-size:20px;font-weight:900;">🎵 New Song Request</h1>
      <p style="margin:6px 0 0;color:rgba(255,255,255,0.8);font-size:13px;">via Mousiqi</p>
    </div>
    <div style="padding:28px 32px;">
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr>
          <td style="padding:8px 0;color:rgba(0,0,0,0.5);width:140px">Song</td>
          <td style="padding:8px 0;font-weight:700;font-size:15px;">${esc(req.title)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:rgba(0,0,0,0.5)">Artist</td>
          <td style="padding:8px 0;font-weight:600;">${esc(req.artist)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:rgba(0,0,0,0.5)">Requested by</td>
          <td style="padding:8px 0;">${esc(req.requestedBy)}</td>
        </tr>
        ${noteLine}
        ${fileLine}
        <tr>
          <td style="padding:8px 0;color:rgba(0,0,0,0.5)">Submitted</td>
          <td style="padding:8px 0;">${new Date(req.createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</td>
        </tr>
      </table>
      <div style="margin-top:24px;padding:12px 16px;background:#f9f5ff;border-radius:8px;border-left:4px solid #a855f7;">
        <p style="margin:0;font-size:12px;color:#666;">
          View and manage this request in the <a href="/#admin" style="color:#a855f7;font-weight:600;">Mousiqi Admin Panel</a>.
        </p>
      </div>
      <p style="margin-top:20px;font-size:11px;color:#aaa;">© Mousiqi · mousiqi.stream@gmail.com</p>
    </div>
  </div>
</body></html>`,
    attachments,
  });
}

// ── POST /api/requests — public; accepts optional audio/video attachment ─────
router.post(
  "/",
  (req: Request, res: Response, next: NextFunction) => {
    upload.single("file")(req, res, (err: unknown) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === "LIMIT_FILE_SIZE") {
            res.status(413).json({ error: `File must be under ${MAX_MB} MB.` });
          } else {
            res.status(400).json({ error: `Upload error: ${err.message}` });
          }
        } else if (err instanceof Error) {
          res.status(400).json({ error: err.message });
        } else {
          next(err);
        }
        return;
      }
      next();
    });
  },
  async (req: Request, res: Response) => {
    const { title, artist, requestedBy, note } = req.body as {
      title?: string; artist?: string; requestedBy?: string; note?: string;
    };

    if (!title?.trim() || !artist?.trim()) {
      res.status(400).json({ error: "title and artist are required" });
      return;
    }

    // Server-side length caps
    if (title.trim().length > 150) { res.status(400).json({ error: "title too long (max 150 chars)" }); return; }
    if (artist.trim().length > 150) { res.status(400).json({ error: "artist too long (max 150 chars)" }); return; }
    if ((requestedBy || "").length > 100) { res.status(400).json({ error: "requestedBy too long (max 100 chars)" }); return; }
    if ((note || "").length > 500) { res.status(400).json({ error: "note too long (max 500 chars)" }); return; }

    const request: SongRequest = {
      id: `req_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      title: title.trim(),
      artist: artist.trim(),
      requestedBy: (requestedBy || "Anonymous").trim(),
      note: (note || "").trim(),
      fileName: req.file?.originalname,
      fileSize: req.file?.size,
      fileMime: req.file?.mimetype,
      status: "pending",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    requests.unshift(request);

    // Fire-and-forget email notification
    sendRequestNotification(request, req.file).catch(err => {
      console.error("[requests] Email notification failed:", err);
    });

    res.status(201).json({ ok: true, request });
  }
);

// ── GET /api/requests — admin only ──────────────────────────────────────────
router.get("/", (req: Request, res: Response) => {
  const token = req.headers["x-admin-token"] as string;
  if (!validateToken(token)) { res.status(401).json({ error: "Unauthorized" }); return; }

  const status = req.query.status as string | undefined;
  const filtered = status ? requests.filter(r => r.status === status) : requests;
  res.json({ requests: filtered, total: requests.length });
});

// ── PATCH /api/requests/:id — admin: update status ──────────────────────────
router.patch("/:id", (req: Request, res: Response) => {
  const token = req.headers["x-admin-token"] as string;
  if (!validateToken(token)) { res.status(401).json({ error: "Unauthorized" }); return; }

  const { status } = req.body as { status?: string };
  if (!status || !["approved", "rejected", "pending"].includes(status)) {
    res.status(400).json({ error: "status must be approved, rejected, or pending" });
    return;
  }

  const idx = requests.findIndex(r => r.id === req.params.id);
  if (idx === -1) { res.status(404).json({ error: "Request not found" }); return; }

  requests[idx] = { ...requests[idx], status: status as SongRequest["status"], updatedAt: Date.now() };
  res.json({ ok: true, request: requests[idx] });
});

// ── DELETE /api/requests/:id — admin: delete request ────────────────────────
router.delete("/:id", (req: Request, res: Response) => {
  const token = req.headers["x-admin-token"] as string;
  if (!validateToken(token)) { res.status(401).json({ error: "Unauthorized" }); return; }

  const idx = requests.findIndex(r => r.id === req.params.id);
  if (idx === -1) { res.status(404).json({ error: "Request not found" }); return; }

  requests.splice(idx, 1);
  res.json({ ok: true });
});

export default router;
