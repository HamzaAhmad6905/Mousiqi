import { Router, type Request, type Response } from "express";

const router = Router();

let adminUsername = process.env.ADMIN_USERNAME || "mousiqi_admin";
let adminPassword = process.env.ADMIN_PASSWORD || "Mousiqi@2026!";
let googleClientId = process.env.GOOGLE_CLIENT_ID || "";

// ── Public config (non-sensitive values the frontend needs) ───────────────────
router.get("/public-config", (_req: Request, res: Response) => {
  res.json({ googleClientId });
});

// ── Verify admin credentials ───────────────────────────────────────────────────
router.post("/verify", (req: Request, res: Response) => {
  const { username, password } = req.body as { username?: string; password?: string };
  if (username === adminUsername && password === adminPassword) {
    res.json({ ok: true, token: adminPassword });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

// ── Update admin credentials ───────────────────────────────────────────────────
router.post("/update-credentials", (req: Request, res: Response) => {
  const { currentPassword, newUsername, newPassword } = req.body as {
    currentPassword?: string; newUsername?: string; newPassword?: string;
  };
  if (currentPassword !== adminPassword) {
    res.status(401).json({ error: "Current password is incorrect" });
    return;
  }
  if (!newUsername || !newPassword) {
    res.status(400).json({ error: "newUsername and newPassword are required" });
    return;
  }
  if (newPassword.length < 8) {
    res.status(400).json({ error: "Password must be at least 8 characters" });
    return;
  }
  adminUsername = newUsername;
  adminPassword = newPassword;
  res.json({ ok: true });
});

// ── Update Google Client ID ────────────────────────────────────────────────────
router.post("/update-google-client-id", (req: Request, res: Response) => {
  const token = req.headers["x-admin-token"] as string;
  if (token !== adminPassword) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const { clientId } = req.body as { clientId?: string };
  googleClientId = (clientId || "").trim();
  res.json({ ok: true, googleClientId });
});

export default router;
