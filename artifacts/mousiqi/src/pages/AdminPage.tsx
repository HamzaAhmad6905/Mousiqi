import { useState, useEffect, useCallback } from "react";

interface SongRequest {
  id: string;
  title: string;
  artist: string;
  requestedBy: string;
  note: string;
  status: "pending" | "approved" | "rejected";
  createdAt: number;
}

type Tab = "requests" | "credentials" | "google";

function LoginPanel({ onLogin }: { onLogin: (token: string) => void }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user, password: pass }),
      });
      const data = await res.json() as { ok?: boolean; token?: string; error?: string };
      if (res.ok && data.token) {
        onLogin(data.token);
      } else {
        setError(data.error || "Invalid credentials.");
      }
    } catch { setError("Server error — try again."); }
    finally { setLoading(false); }
  }

  const inp: React.CSSProperties = {
    background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "12px", padding: "13px 16px", color: "#fff", fontSize: "14px",
    outline: "none", fontFamily: "inherit", width: "100%", boxSizing: "border-box", transition: "border-color 0.2s",
  };

  return (
    <div style={{ minHeight: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px", background: "#0a0a0f" }}>
      <div style={{ background: "linear-gradient(180deg,#1a1025,#0f0f1a)", border: "1px solid rgba(168,85,247,0.2)", borderRadius: "24px", padding: "40px", width: "100%", maxWidth: "400px" }}>
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ fontSize: "40px", marginBottom: "12px" }}>🔐</div>
          <h2 style={{ fontSize: "22px", fontWeight: "800", margin: "0 0 6px" }}>Admin Access</h2>
          <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)", margin: 0 }}>Restricted to administrators only.</p>
        </div>
        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <input type="text" placeholder="Username" value={user} onChange={e => setUser(e.target.value)} style={inp}
            onFocus={e => (e.target as HTMLInputElement).style.borderColor = "rgba(168,85,247,0.6)"}
            onBlur={e => (e.target as HTMLInputElement).style.borderColor = "rgba(255,255,255,0.12)"} />
          <input type="password" placeholder="Password" value={pass} onChange={e => setPass(e.target.value)} style={inp}
            onFocus={e => (e.target as HTMLInputElement).style.borderColor = "rgba(168,85,247,0.6)"}
            onBlur={e => (e.target as HTMLInputElement).style.borderColor = "rgba(255,255,255,0.12)"} />
          {error && <p style={{ fontSize: "13px", color: "#f87171", margin: 0 }}>{error}</p>}
          <button type="submit" disabled={loading} style={{
            background: "linear-gradient(135deg,#a855f7,#ec4899)", color: "#fff", borderRadius: "99px",
            padding: "14px", border: "none", cursor: loading ? "not-allowed" : "pointer",
            fontSize: "15px", fontWeight: "700", fontFamily: "inherit", opacity: loading ? 0.8 : 1, marginTop: "4px",
          }}>{loading ? "Verifying..." : "Enter Admin Panel"}</button>
        </form>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [tab, setTab] = useState<Tab>("requests");

  // Requests state
  const [requests, setRequests] = useState<SongRequest[]>([]);
  const [reqLoading, setReqLoading] = useState(false);
  const [reqFilter, setReqFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [actionMsg, setActionMsg] = useState("");

  // Credentials state
  const [curPass, setCurPass] = useState("");
  const [newUser, setNewUser] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [credMsg, setCredMsg] = useState("");
  const [credErr, setCredErr] = useState("");
  const [credLoading, setCredLoading] = useState(false);

  // Google OAuth state
  const [googleClientId, setGoogleClientId] = useState("");
  const [googleSaved, setGoogleSaved] = useState("");
  const [googleErr, setGoogleErr] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);

  const fetchRequests = useCallback(async (t: string) => {
    setReqLoading(true);
    try {
      const res = await fetch("/api/requests", { headers: { "x-admin-token": t } });
      if (res.ok) {
        const data = await res.json() as { requests: SongRequest[] };
        setRequests(data.requests || []);
      }
    } catch { /* ignore */ }
    finally { setReqLoading(false); }
  }, []);

  const fetchGoogleClientId = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/public-config");
      if (res.ok) {
        const d = await res.json() as { googleClientId?: string };
        setGoogleClientId(d.googleClientId || "");
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (token) {
      fetchRequests(token);
      fetchGoogleClientId();
    }
  }, [token, fetchRequests, fetchGoogleClientId]);

  async function updateStatus(id: string, status: "approved" | "rejected") {
    setActionMsg("");
    const res = await fetch(`/api/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-token": token },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
      setActionMsg(`✅ Request ${status}.`);
      setTimeout(() => setActionMsg(""), 3000);
    }
  }

  async function deleteRequest(id: string) {
    const res = await fetch(`/api/requests/${id}`, {
      method: "DELETE", headers: { "x-admin-token": token },
    });
    if (res.ok) setRequests(prev => prev.filter(r => r.id !== id));
  }

  async function handleCredentialUpdate(e: React.FormEvent) {
    e.preventDefault();
    setCredMsg(""); setCredErr("");
    if (newPass !== confirmPass) { setCredErr("Passwords don't match."); return; }
    if (newPass.length < 8) { setCredErr("Password must be at least 8 characters."); return; }
    setCredLoading(true);
    try {
      const res = await fetch("/api/admin/update-credentials", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: curPass, newUsername: newUser, newPassword: newPass }),
      });
      const d = await res.json() as { ok?: boolean; error?: string };
      if (res.ok) {
        setToken(newPass);
        setCredMsg("✅ Credentials updated! You're still logged in with the new password.");
        setCurPass(""); setNewUser(""); setNewPass(""); setConfirmPass("");
      } else setCredErr(d.error || "Update failed.");
    } catch { setCredErr("Server error."); }
    finally { setCredLoading(false); }
  }

  async function handleGoogleSave(e: React.FormEvent) {
    e.preventDefault();
    setGoogleSaved(""); setGoogleErr(""); setGoogleLoading(true);
    try {
      const res = await fetch("/api/admin/update-google-client-id", {
        method: "POST", headers: { "Content-Type": "application/json", "x-admin-token": token },
        body: JSON.stringify({ clientId: googleClientId }),
      });
      const d = await res.json() as { ok?: boolean; error?: string };
      if (res.ok) setGoogleSaved("✅ Google Client ID saved! Sign-in is now active.");
      else setGoogleErr(d.error || "Failed to save.");
    } catch { setGoogleErr("Server error."); }
    finally { setGoogleLoading(false); }
  }

  const inp: React.CSSProperties = {
    background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: "12px", padding: "13px 16px", color: "#fff", fontSize: "14px",
    outline: "none", fontFamily: "inherit", width: "100%", boxSizing: "border-box", transition: "border-color 0.2s",
  };
  const focusIn = (e: React.FocusEvent<HTMLInputElement>) => (e.target.style.borderColor = "rgba(168,85,247,0.6)");
  const focusOut = (e: React.FocusEvent<HTMLInputElement>) => (e.target.style.borderColor = "rgba(255,255,255,0.12)");

  const filtered = reqFilter === "all" ? requests : requests.filter(r => r.status === reqFilter);
  const pendingCount = requests.filter(r => r.status === "pending").length;

  if (!token) return <LoginPanel onLogin={setToken} />;

  return (
    <div style={{ minHeight: "100%", padding: "40px clamp(20px,5vw,60px)", background: "#0a0a0f" }}>
      <div style={{ maxWidth: "780px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "32px" }}>
          <div style={{ fontSize: "28px" }}>🔐</div>
          <div>
            <h1 style={{ fontSize: "24px", fontWeight: "900", margin: 0 }}>Admin Panel</h1>
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", margin: 0 }}>Mousiqi Dashboard</p>
          </div>
          <button onClick={() => setToken("")} style={{
            marginLeft: "auto", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "99px", padding: "8px 16px", color: "rgba(255,255,255,0.6)", cursor: "pointer", fontFamily: "inherit", fontSize: "13px",
          }}>Sign out</button>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "4px", marginBottom: "28px", background: "rgba(255,255,255,0.04)", borderRadius: "14px", padding: "4px" }}>
          {([ ["requests", "🎵 Song Requests", pendingCount], ["google", "🔑 Google Sign-In", 0], ["credentials", "🛡️ Credentials", 0] ] as [Tab, string, number][]).map(([id, label, count]) => (
            <button key={id} onClick={() => setTab(id)} style={{
              flex: 1, padding: "10px 16px", borderRadius: "10px", border: "none", cursor: "pointer",
              background: tab === id ? "rgba(168,85,247,0.2)" : "transparent",
              color: tab === id ? "#a855f7" : "rgba(255,255,255,0.5)",
              fontSize: "13px", fontWeight: "700", fontFamily: "inherit", transition: "all 0.15s",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
            }}>
              {label}
              {count > 0 && (
                <span style={{ background: "#ef4444", color: "#fff", borderRadius: "99px", padding: "1px 7px", fontSize: "11px", fontWeight: "800" }}>
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── Song Requests Tab ── */}
        {tab === "requests" && (
          <div>
            <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
              {(["all", "pending", "approved", "rejected"] as const).map(f => (
                <button key={f} onClick={() => setReqFilter(f)} style={{
                  padding: "7px 16px", borderRadius: "99px", border: "1px solid",
                  borderColor: reqFilter === f ? "rgba(168,85,247,0.5)" : "rgba(255,255,255,0.1)",
                  background: reqFilter === f ? "rgba(168,85,247,0.15)" : "transparent",
                  color: reqFilter === f ? "#a855f7" : "rgba(255,255,255,0.5)",
                  cursor: "pointer", fontSize: "12px", fontWeight: "700", fontFamily: "inherit",
                  textTransform: "capitalize",
                }}>
                  {f === "all" ? `All (${requests.length})` : `${f.charAt(0).toUpperCase() + f.slice(1)} (${requests.filter(r=>r.status===f).length})`}
                </button>
              ))}
              <button onClick={() => fetchRequests(token)} style={{
                marginLeft: "auto", padding: "7px 16px", borderRadius: "99px",
                border: "1px solid rgba(255,255,255,0.1)", background: "transparent",
                color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: "12px", fontFamily: "inherit",
              }}>↻ Refresh</button>
            </div>

            {actionMsg && <p style={{ fontSize: "13px", color: "#4ade80", marginBottom: "16px" }}>{actionMsg}</p>}

            {reqLoading ? (
              <div style={{ textAlign: "center", padding: "60px 0", color: "rgba(255,255,255,0.3)" }}>Loading...</div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0" }}>
                <div style={{ fontSize: "40px", marginBottom: "12px" }}>🎵</div>
                <p style={{ color: "rgba(255,255,255,0.35)", margin: 0 }}>
                  {reqFilter === "all" ? "No song requests yet." : `No ${reqFilter} requests.`}
                </p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {filtered.map(req => (
                  <div key={req.id} style={{
                    background: req.status === "approved" ? "rgba(74,222,128,0.06)" : req.status === "rejected" ? "rgba(248,113,113,0.06)" : "rgba(22,22,31,0.8)",
                    border: `1px solid ${req.status === "approved" ? "rgba(74,222,128,0.2)" : req.status === "rejected" ? "rgba(248,113,113,0.2)" : "rgba(255,255,255,0.07)"}`,
                    borderRadius: "16px", padding: "18px 20px",
                  }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                          <span style={{ fontSize: "15px", fontWeight: "700" }}>{req.title}</span>
                          <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>by {req.artist}</span>
                          <span style={{
                            fontSize: "10px", fontWeight: "800", padding: "2px 8px", borderRadius: "99px",
                            background: req.status === "approved" ? "rgba(74,222,128,0.15)" : req.status === "rejected" ? "rgba(248,113,113,0.15)" : "rgba(168,85,247,0.15)",
                            color: req.status === "approved" ? "#4ade80" : req.status === "rejected" ? "#f87171" : "#c084fc",
                            textTransform: "uppercase", letterSpacing: "0.5px",
                          }}>{req.status}</span>
                        </div>
                        <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginBottom: req.note ? "6px" : 0 }}>
                          Requested by <strong style={{ color: "rgba(255,255,255,0.6)" }}>{req.requestedBy}</strong>
                          {" · "}{new Date(req.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                        </div>
                        {req.note && (
                          <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", fontStyle: "italic", background: "rgba(255,255,255,0.04)", borderRadius: "8px", padding: "8px 10px", marginTop: "6px" }}>
                            "{req.note}"
                          </div>
                        )}
                      </div>
                      <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                        {req.status !== "approved" && (
                          <button onClick={() => updateStatus(req.id, "approved")} style={{
                            background: "rgba(74,222,128,0.15)", border: "1px solid rgba(74,222,128,0.3)",
                            borderRadius: "8px", padding: "6px 12px", color: "#4ade80",
                            cursor: "pointer", fontSize: "12px", fontWeight: "700", fontFamily: "inherit",
                          }}>✓ Approve</button>
                        )}
                        {req.status !== "rejected" && (
                          <button onClick={() => updateStatus(req.id, "rejected")} style={{
                            background: "rgba(248,113,113,0.12)", border: "1px solid rgba(248,113,113,0.25)",
                            borderRadius: "8px", padding: "6px 12px", color: "#f87171",
                            cursor: "pointer", fontSize: "12px", fontWeight: "700", fontFamily: "inherit",
                          }}>✗ Reject</button>
                        )}
                        <button onClick={() => deleteRequest(req.id)} style={{
                          background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                          borderRadius: "8px", padding: "6px 10px", color: "rgba(255,255,255,0.35)",
                          cursor: "pointer", fontSize: "12px", fontFamily: "inherit",
                        }}>🗑</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Google Sign-In Tab ── */}
        {tab === "google" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ background: "linear-gradient(135deg,rgba(66,133,244,0.1),rgba(52,168,83,0.1))", border: "1px solid rgba(66,133,244,0.25)", borderRadius: "20px", padding: "28px" }}>
              <h3 style={{ margin: "0 0 6px", fontSize: "17px", fontWeight: "800" }}>🔑 Google Sign-In Setup</h3>
              <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.55)", margin: "0 0 20px", lineHeight: "1.7" }}>
                Enter your Google OAuth Client ID below to enable "Continue with Google" sign-in for all users.
              </p>

              <form onSubmit={handleGoogleSave} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: "600", color: "rgba(255,255,255,0.45)", display: "block", marginBottom: "6px" }}>
                    Google OAuth Client ID
                  </label>
                  <input
                    type="text"
                    placeholder="123456789-abc....apps.googleusercontent.com"
                    value={googleClientId}
                    onChange={e => setGoogleClientId(e.target.value)}
                    style={inp}
                    onFocus={focusIn} onBlur={focusOut}
                  />
                </div>
                {googleErr && <p style={{ fontSize: "13px", color: "#f87171", margin: 0 }}>{googleErr}</p>}
                {googleSaved && <p style={{ fontSize: "13px", color: "#4ade80", margin: 0 }}>{googleSaved}</p>}
                <button type="submit" disabled={googleLoading} style={{
                  background: "linear-gradient(135deg,#4285F4,#34A853)", color: "#fff", borderRadius: "99px",
                  padding: "13px", border: "none", cursor: googleLoading ? "not-allowed" : "pointer",
                  fontSize: "14px", fontWeight: "700", fontFamily: "inherit", opacity: googleLoading ? 0.8 : 1,
                }}>
                  {googleLoading ? "Saving..." : "Save Google Client ID"}
                </button>
              </form>
            </div>

            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "20px", padding: "28px" }}>
              <h4 style={{ margin: "0 0 14px", fontSize: "15px", fontWeight: "700" }}>📋 How to get your Google Client ID</h4>
              <ol style={{ margin: 0, paddingLeft: "20px", color: "rgba(255,255,255,0.6)", fontSize: "13px", lineHeight: "2.2" }}>
                <li>Go to <a href="https://console.cloud.google.com" target="_blank" rel="noreferrer" style={{ color: "#a855f7" }}>console.cloud.google.com</a></li>
                <li>Create a new project (or select an existing one)</li>
                <li>Go to <strong style={{ color: "#fff" }}>APIs & Services → Credentials</strong></li>
                <li>Click <strong style={{ color: "#fff" }}>Create Credentials → OAuth 2.0 Client ID</strong></li>
                <li>Choose <strong style={{ color: "#fff" }}>Web application</strong></li>
                <li>Add your Replit domain to <strong style={{ color: "#fff" }}>Authorised JavaScript origins</strong>:<br/>
                  <code style={{ background: "rgba(255,255,255,0.08)", padding: "2px 8px", borderRadius: "4px", fontSize: "12px" }}>
                    https://*.replit.dev
                  </code>
                </li>
                <li>Copy the Client ID and paste it above</li>
              </ol>
              <div style={{ marginTop: "16px", padding: "12px 16px", background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: "10px" }}>
                <p style={{ margin: 0, fontSize: "12px", color: "rgba(245,158,11,0.8)", lineHeight: "1.6" }}>
                  ⚠️ The Client ID is stored in server memory. For permanent storage, set the <code style={{ background: "rgba(255,255,255,0.08)", padding: "1px 5px", borderRadius: "3px" }}>GOOGLE_CLIENT_ID</code> environment variable in Replit Secrets.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── Credentials Tab ── */}
        {tab === "credentials" && (
          <div style={{ background: "linear-gradient(180deg,#1a1025,#0f0f1a)", border: "1px solid rgba(168,85,247,0.2)", borderRadius: "20px", padding: "32px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: "700", margin: "0 0 6px" }}>🛡️ Update Admin Credentials</h3>
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", margin: "0 0 24px", lineHeight: "1.6" }}>
              Changes are in-memory only. Set <code style={{ background: "rgba(255,255,255,0.08)", padding: "2px 6px", borderRadius: "4px" }}>ADMIN_USERNAME</code> and{" "}
              <code style={{ background: "rgba(255,255,255,0.08)", padding: "2px 6px", borderRadius: "4px" }}>ADMIN_PASSWORD</code> in Replit Secrets for permanent credentials.
            </p>
            <form onSubmit={handleCredentialUpdate} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {[
                ["Current Password", curPass, setCurPass, "password", "Current password"],
                ["New Username", newUser, setNewUser, "text", "New username"],
                ["New Password", newPass, setNewPass, "password", "New password (min 8 chars)"],
                ["Confirm New Password", confirmPass, setConfirmPass, "password", "Confirm new password"],
              ].map(([label, val, setter, type, ph]) => (
                <div key={label as string}>
                  <label style={{ fontSize: "12px", fontWeight: "600", color: "rgba(255,255,255,0.45)", display: "block", marginBottom: "6px" }}>{label as string}</label>
                  <input type={type as string} placeholder={ph as string} value={val as string}
                    onChange={e => (setter as (v: string) => void)(e.target.value)} style={inp}
                    onFocus={focusIn} onBlur={focusOut} />
                </div>
              ))}
              {credErr && <p style={{ fontSize: "13px", color: "#f87171", margin: 0 }}>{credErr}</p>}
              {credMsg && <p style={{ fontSize: "13px", color: "#4ade80", margin: 0 }}>{credMsg}</p>}
              <button type="submit" disabled={credLoading} style={{
                background: "linear-gradient(135deg,#a855f7,#ec4899)", color: "#fff", borderRadius: "99px",
                padding: "14px", border: "none", cursor: credLoading ? "not-allowed" : "pointer",
                fontSize: "15px", fontWeight: "700", fontFamily: "inherit", opacity: credLoading ? 0.8 : 1, marginTop: "8px",
              }}>{credLoading ? "Updating..." : "Update Credentials"}</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
