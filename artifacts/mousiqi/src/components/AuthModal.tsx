import { useState, useEffect, useRef } from "react";
import { useUser } from "../context/UserContext";
import logo from "@assets/ChatGPT_Image_Jun_9,_2026,_03_56_43_AM_1781535507229.png";

interface AuthModalProps {
  onClose: () => void;
  initialMode?: "login" | "signup";
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
            ux_mode?: string;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: {
              theme?: string;
              size?: string;
              shape?: string;
              width?: number;
              text?: string;
            }
          ) => void;
          prompt: () => void;
        };
      };
    };
  }
}

async function sendWelcomeEmail(name: string, email: string): Promise<void> {
  try {
    await fetch("/api/auth/welcome-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });
  } catch { /* best-effort */ }
}

function parseJwt(token: string): Record<string, unknown> {
  try { return JSON.parse(atob(token.split(".")[1])); } catch { return {}; }
}

async function fetchGoogleClientId(): Promise<string> {
  try {
    const res = await fetch("/api/admin/public-config");
    if (res.ok) {
      const d = await res.json() as { googleClientId?: string };
      return d.googleClientId || "";
    }
  } catch { /* ignore */ }
  return "";
}

export default function AuthModal({ onClose, initialMode = "signup" }: AuthModalProps) {
  const { login } = useUser();
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleClientId, setGoogleClientId] = useState<string>("");
  const [googleReady, setGoogleReady] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef<string>("");

  // Fetch Google Client ID on mount
  useEffect(() => {
    const envClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
    if (envClientId) {
      setGoogleClientId(envClientId);
    } else {
      fetchGoogleClientId().then(id => setGoogleClientId(id));
    }
  }, []);

  // Initialize GSI and render the button whenever clientId or mode changes
  useEffect(() => {
    if (!googleClientId) return;

    const handleCredential = async (response: { credential: string }) => {
      const payload = parseJwt(response.credential);
      const googleName = (payload.name as string) || ((payload.email as string) || "").split("@")[0];
      const googleEmail = (payload.email as string) || "";
      login(googleName, googleEmail);
      if (mode === "signup") await sendWelcomeEmail(googleName, googleEmail);
      onClose();
    };

    const renderGoogleButton = () => {
      if (!window.google || !googleBtnRef.current) return;

      // Re-initialize with current callback (mode may have changed)
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: handleCredential,
        auto_select: false,
        ux_mode: "popup",
      });

      // Clear previous render and re-render
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "filled_black",
        size: "large",
        shape: "pill",
        width: googleBtnRef.current.offsetWidth || 380,
        text: mode === "signup" ? "signup_with" : "signin_with",
      });

      initializedRef.current = googleClientId;
      setGoogleReady(true);
    };

    if (window.google) {
      renderGoogleButton();
    } else {
      // Load GSI script if not already present
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src="https://accounts.google.com/gsi/client"]'
      );
      if (existing) {
        existing.addEventListener("load", renderGoogleButton);
      } else {
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = renderGoogleButton;
        document.head.appendChild(script);
      }
    }
  }, [googleClientId, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-render button after modal DOM is ready (size may differ)
  useEffect(() => {
    if (!googleClientId || !window.google || !googleBtnRef.current) return;
    const timer = setTimeout(() => {
      if (!window.google || !googleBtnRef.current || !googleClientId) return;
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "filled_black",
        size: "large",
        shape: "pill",
        width: googleBtnRef.current.offsetWidth || 380,
        text: mode === "signup" ? "signup_with" : "signin_with",
      });
    }, 100);
    return () => clearTimeout(timer);
  }, [googleClientId, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "signup") {
        if (!name.trim()) { setError("Please enter your name."); setLoading(false); return; }
        login(name.trim(), email.trim());
        await sendWelcomeEmail(name.trim(), email.trim());
        onClose();
      } else {
        if (!email.trim()) { setError("Please enter your email."); setLoading(false); return; }
        login(email.split("@")[0] || email, email.trim());
        onClose();
      }
    } catch { setError("Something went wrong. Please try again."); }
    finally { setLoading(false); }
  };

  const inp: React.CSSProperties = {
    background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "12px", padding: "13px 16px", color: "#fff", fontSize: "14px",
    outline: "none", fontFamily: "inherit", width: "100%", boxSizing: "border-box",
    transition: "border-color 0.2s",
  };
  const focusIn = (e: React.FocusEvent<HTMLInputElement>) =>
    (e.target.style.borderColor = "rgba(168,85,247,0.6)");
  const focusOut = (e: React.FocusEvent<HTMLInputElement>) =>
    (e.target.style.borderColor = "rgba(255,255,255,0.1)");

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 2000, background: "rgba(0,0,0,0.85)",
      backdropFilter: "blur(8px)", display: "flex", alignItems: "center",
      justifyContent: "center", padding: "20px",
    }} onClick={onClose}>
      <div style={{
        background: "linear-gradient(180deg,#1a1025,#0f0f1a)",
        border: "1px solid rgba(168,85,247,0.2)", borderRadius: "24px",
        padding: "40px", width: "100%", maxWidth: "420px",
        boxShadow: "0 40px 80px rgba(0,0,0,0.6)", position: "relative",
      }} onClick={e => e.stopPropagation()}>

        {/* Close */}
        <button onClick={onClose} style={{
          position: "absolute", top: "16px", right: "16px",
          background: "rgba(255,255,255,0.08)", border: "none",
          width: "32px", height: "32px", borderRadius: "50%", cursor: "pointer",
          color: "rgba(255,255,255,0.6)", display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>

        {/* Logo + heading */}
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <img src={logo} alt="Mousiqi" style={{ width: "48px", height: "48px", objectFit: "contain", marginBottom: "12px" }} />
          <h2 style={{ fontSize: "20px", fontWeight: "800", margin: "0 0 6px" }}>
            {mode === "signup" ? "Join Mousiqi" : "Welcome back"}
          </h2>
          <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)", margin: 0 }}>
            {mode === "signup" ? "Start listening free" : "Sign in to Mousiqi"}
          </p>
        </div>

        {/* Google rendered button — always present in DOM so renderButton has a target */}
        <div style={{ marginBottom: "20px" }}>
          {/* Container Google renders into */}
          <div
            ref={googleBtnRef}
            style={{
              width: "100%",
              minHeight: googleReady ? "44px" : "0px",
              display: "flex", justifyContent: "center",
              transition: "min-height 0.2s",
            }}
          />
          {/* Fallback shown while Google SDK loads or if not configured */}
          {!googleReady && (
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
              background: "rgba(255,255,255,0.06)", borderRadius: "99px", padding: "12px",
              border: "1px solid rgba(255,255,255,0.1)", cursor: googleClientId ? "wait" : "default",
              fontSize: "14px", fontWeight: "600", color: "rgba(255,255,255,0.4)",
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" style={{ opacity: 0.4 }}>
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              {googleClientId ? "Loading Google Sign-In…" : "Continue with Google (setup required)"}
            </div>
          )}
          {!googleClientId && (
            <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", textAlign: "center", margin: "6px 0 0" }}>
              Admin can configure at{" "}
              <a href="/#admin" style={{ color: "rgba(168,85,247,0.7)", textDecoration: "none" }}>/#admin → Google</a>
            </p>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
          <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.1)" }} />
          <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", fontWeight: "600" }}>OR</span>
          <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.1)" }} />
        </div>

        {/* Email form */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {mode === "signup" && (
            <input
              type="text" placeholder="Your name" value={name}
              onChange={e => setName(e.target.value)}
              style={inp} onFocus={focusIn} onBlur={focusOut}
            />
          )}
          <input
            type="email" placeholder="Email address" value={email}
            onChange={e => setEmail(e.target.value)}
            style={inp} onFocus={focusIn} onBlur={focusOut}
          />
          <input
            type="password" placeholder="Password" value={password}
            onChange={e => setPassword(e.target.value)}
            style={inp} onFocus={focusIn} onBlur={focusOut}
          />
          {error && <p style={{ fontSize: "13px", color: "#f87171", margin: 0 }}>{error}</p>}
          <button type="submit" disabled={loading} style={{
            background: "linear-gradient(135deg,#a855f7,#ec4899)", color: "#fff",
            borderRadius: "99px", padding: "14px", border: "none",
            cursor: loading ? "not-allowed" : "pointer", fontSize: "15px",
            fontWeight: "700", fontFamily: "inherit", opacity: loading ? 0.8 : 1, marginTop: "4px",
          }}>
            {loading ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
          </button>
        </form>

        {/* Toggle mode */}
        <p style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "rgba(255,255,255,0.45)" }}>
          {mode === "signup" ? "Already have an account?" : "Don't have an account?"}{" "}
          <button onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setError(""); }}
            style={{ background: "none", border: "none", color: "#a855f7", cursor: "pointer", fontWeight: "700", fontFamily: "inherit", fontSize: "13px" }}>
            {mode === "signup" ? "Sign in" : "Sign up"}
          </button>
        </p>
      </div>
    </div>
  );
}
