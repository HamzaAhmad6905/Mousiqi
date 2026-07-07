import { Router, type Request, type Response } from "express";
import nodemailer from "nodemailer";

const router = Router();

function getTransporter() {
  const user = process.env.GMAIL_USER || "mousiqi.stream@gmail.com";
  const pass = process.env.GMAIL_APP_PASSWORD || "";
  if (!pass) return null;
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

router.post("/welcome-email", async (req: Request, res: Response) => {
  const { name, email } = req.body as { name?: string; email?: string };
  if (!email) { res.status(400).json({ error: "email required" }); return; }

  const transporter = getTransporter();
  if (!transporter) {
    console.warn("[auth] GMAIL_APP_PASSWORD not set — skipping welcome email");
    res.json({ ok: true, skipped: true });
    return;
  }

  const displayName = name || email.split("@")[0];

  try {
    await transporter.sendMail({
      from: `"Mousiqi" <mousiqi.stream@gmail.com>`,
      to: email,
      subject: "Welcome to Mousiqi 🎵",
      html: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8" /></head>
        <body style="margin:0;padding:0;background:#0a0a0f;font-family:'Segoe UI',Arial,sans-serif;color:#fff;">
          <div style="max-width:560px;margin:40px auto;background:linear-gradient(180deg,#1a1025,#0f0f1a);border-radius:20px;overflow:hidden;border:1px solid rgba(168,85,247,0.2);">
            <div style="background:linear-gradient(135deg,#a855f7,#ec4899);padding:40px;text-align:center;">
              <h1 style="margin:0;font-size:32px;font-weight:900;letter-spacing:-1px;">🎵 Mousiqi</h1>
              <p style="margin:8px 0 0;opacity:.85;font-size:14px;">Your music, everywhere.</p>
            </div>
            <div style="padding:36px 40px;">
              <h2 style="margin:0 0 12px;font-size:22px;font-weight:800;">Welcome, ${displayName}! 🎉</h2>
              <p style="margin:0 0 20px;color:rgba(255,255,255,.7);line-height:1.7;">
                Thanks for signing up with Mousiqi! We're thrilled to have you join millions of music lovers streaming their favourite tracks every day.
              </p>
              <p style="margin:0 0 20px;color:rgba(255,255,255,.7);line-height:1.7;">
                Here's what you can do right now:
              </p>
              <ul style="margin:0 0 24px;padding-left:20px;color:rgba(255,255,255,.7);line-height:2;">
                <li>🔥 Explore trending songs from around the world</li>
                <li>🎤 Discover Pakistani and global artists</li>
                <li>🤖 Try the AI Mood DJ — just describe how you feel</li>
                <li>📋 Create and share your own playlists</li>
              </ul>
              <div style="text-align:center;margin:28px 0;">
                <a href="https://mousiqi.repl.co" style="display:inline-block;background:linear-gradient(135deg,#a855f7,#ec4899);color:#fff;text-decoration:none;border-radius:99px;padding:14px 36px;font-weight:700;font-size:15px;">Start Listening Now 🎶</a>
              </div>
              <p style="margin:24px 0 0;font-size:12px;color:rgba(255,255,255,.3);text-align:center;">
                © 2026 Mousiqi · mousiqi.stream@gmail.com<br/>
                You received this because you signed up for Mousiqi.
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error("[auth] Failed to send welcome email:", err);
    res.status(500).json({ error: "Failed to send email" });
  }
});

export default router;
