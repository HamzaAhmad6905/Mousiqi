import { randomBytes, timingSafeEqual } from "node:crypto";

// In-memory session tokens: token -> expiry timestamp
const activeSessions = new Map<string, number>();
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

export function credentialsConfigured(): boolean {
  return Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD);
}

export function issueToken(): string {
  const token = randomBytes(32).toString("hex");
  activeSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

export function validateToken(token: string | undefined): boolean {
  if (!token) return false;
  const expiry = activeSessions.get(token);
  if (!expiry || Date.now() > expiry) {
    if (expiry) activeSessions.delete(token);
    return false;
  }
  return true;
}

/** Constant-time string comparison that handles length mismatches safely. */
export function safeStringEqual(a: string, b: string): boolean {
  // Pad shorter string so timingSafeEqual never throws on length mismatch.
  const maxLen = Math.max(a.length, b.length);
  const bufA = Buffer.alloc(maxLen);
  const bufB = Buffer.alloc(maxLen);
  bufA.write(a);
  bufB.write(b);
  return timingSafeEqual(bufA, bufB);
}
