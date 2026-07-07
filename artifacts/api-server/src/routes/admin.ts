import { Router, type Request, type Response } from "express";
import { credentialsConfigured, issueToken, validateToken, safeStringEqual } from "./adminAuth.js";

const router = Router();

let googleClientId = process.env.GOOGLE_CLIENT_ID || "";

// ── Public config (non-sensitive values the frontend needs) ───────────────────
router.get("/public-config", (_req: Request, res: Response) => {
  res.json({ googleClientId });
});

// ── Verify admin credentials ───────────────────────────────────────────────────
router.post("/verify", (req: Request, res: Response) => {
  if (!credentialsConfigured()) {
    res.status(503).json({ error: "Admin credentials not configured" });
    return;
  }
  const { username, password } = req.body as { username?: string; password?: string };
  if (!username || !password) {
    res.status(400).json({ error: "username and password are required" });
    return;
  }
  const userMatch = safeStringEqual(username, process.env.ADMIN_USERNAME!);
  const passMatch = safeStringEqual(password, process.env.ADMIN_PASSWORD!);
  if (userMatch && passMatch) {
    res.json({ ok: true, token: issueToken() });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

// ── Update admin credentials ───────────────────────────────────────────────────
router.post("/update-credentials", (_req: Request, res: Response) => {
  // Credential updates are not supported at runtime; set ADMIN_USERNAME/ADMIN_PASSWORD env vars instead.
  res.status(501).json({ error: "Use environment variables to manage admin credentials" });
});

// ── Update Google Client ID ────────────────────────────────────────────────────
router.post("/update-google-client-id", (req: Request, res: Response) => {
  const token = req.headers["x-admin-token"] as string;
  if (!validateToken(token)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const { clientId } = req.body as { clientId?: string };
  googleClientId = (clientId || "").trim();
  res.json({ ok: true, googleClientId });
});

export default router;
