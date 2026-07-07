import { useState } from "react";
import { useUser } from "../context/UserContext";

interface Props { onClose: () => void; }

export default function RequestSongModal({ onClose }: Props) {
  const { user } = useUser();
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!title.trim() || !artist.trim()) { setError("Please fill in the song title and artist."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          artist: artist.trim(),
          note: note.trim(),
          requestedBy: user?.name || "Anonymous",
        }),
      });
      if (res.ok) {
        setDone(true);
      } else {
        const d = await res.json() as { error?: string };
        setError(d.error || "Failed to submit request.");
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    background: "rgba(255,255,255,0.07)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "12px", padding: "13px 16px",
    color: "#fff", fontSize: "14px", outline: "none",
    fontFamily: "inherit", width: "100%", boxSizing: "border-box",
    transition: "border-color 0.2s",
  };

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 2000,
      background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: "20px",
    }} onClick={onClose}>
      <div style={{
        background: "linear-gradient(180deg,#1a1025,#0f0f1a)",
        border: "1px solid rgba(168,85,247,0.2)",
        borderRadius: "24px", padding: "40px", width: "100%", maxWidth: "440px",
        boxShadow: "0 40px 80px rgba(0,0,0,0.6)", position: "relative",
      }} onClick={e => e.stopPropagation()}>

        {done ? (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ fontSize: "52px", marginBottom: "16px" }}>🎉</div>
            <h2 style={{ fontSize: "22px", fontWeight: "800", margin: "0 0 10px" }}>Request Submitted!</h2>
            <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "14px", lineHeight: "1.7", margin: "0 0 28px" }}>
              Your song request has been sent to our team. We'll review it and add it to the library if available.
            </p>
            <button onClick={onClose} style={{
              background: "linear-gradient(135deg,#a855f7,#ec4899)",
              color: "#fff", borderRadius: "99px", padding: "13px 36px",
              border: "none", cursor: "pointer", fontSize: "15px", fontWeight: "700", fontFamily: "inherit",
            }}>
              Back to Music
            </button>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: "28px" }}>
              <div style={{ fontSize: "28px", marginBottom: "10px" }}>🎵</div>
              <h2 style={{ fontSize: "20px", fontWeight: "800", margin: "0 0 6px" }}>Request a Song</h2>
              <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)", margin: 0 }}>
                Don't see your favourite track? Let us know and we'll add it.
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "12px", fontWeight: "600", color: "rgba(255,255,255,0.45)", display: "block", marginBottom: "6px" }}>
                  Song Title *
                </label>
                <input
                  type="text" placeholder="e.g. Blinding Lights" value={title}
                  onChange={e => setTitle(e.target.value)} style={inputStyle} maxLength={100}
                  onFocus={e => (e.target as HTMLInputElement).style.borderColor = "rgba(168,85,247,0.6)"}
                  onBlur={e => (e.target as HTMLInputElement).style.borderColor = "rgba(255,255,255,0.1)"}
                />
              </div>
              <div>
                <label style={{ fontSize: "12px", fontWeight: "600", color: "rgba(255,255,255,0.45)", display: "block", marginBottom: "6px" }}>
                  Artist *
                </label>
                <input
                  type="text" placeholder="e.g. The Weeknd" value={artist}
                  onChange={e => setArtist(e.target.value)} style={inputStyle} maxLength={100}
                  onFocus={e => (e.target as HTMLInputElement).style.borderColor = "rgba(168,85,247,0.6)"}
                  onBlur={e => (e.target as HTMLInputElement).style.borderColor = "rgba(255,255,255,0.1)"}
                />
              </div>
              <div>
                <label style={{ fontSize: "12px", fontWeight: "600", color: "rgba(255,255,255,0.45)", display: "block", marginBottom: "6px" }}>
                  Note (optional)
                </label>
                <textarea
                  placeholder="Any additional info — album, year, why you love it..."
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  rows={3} maxLength={300}
                  style={{ ...inputStyle, resize: "none" }}
                  onFocus={e => (e.target as HTMLTextAreaElement).style.borderColor = "rgba(168,85,247,0.6)"}
                  onBlur={e => (e.target as HTMLTextAreaElement).style.borderColor = "rgba(255,255,255,0.1)"}
                />
              </div>

              {error && <p style={{ fontSize: "13px", color: "#f87171", margin: 0 }}>{error}</p>}

              <button type="submit" disabled={loading} style={{
                background: "linear-gradient(135deg,#a855f7,#ec4899)",
                color: "#fff", borderRadius: "99px", padding: "14px",
                border: "none", cursor: loading ? "not-allowed" : "pointer",
                fontSize: "15px", fontWeight: "700", fontFamily: "inherit",
                opacity: loading ? 0.8 : 1, marginTop: "4px",
              }}>
                {loading ? "Submitting..." : "Submit Request"}
              </button>
            </form>
          </>
        )}

        <button onClick={onClose} style={{
          position: "absolute", top: "16px", right: "16px",
          background: "rgba(255,255,255,0.08)", border: "none",
          width: "32px", height: "32px", borderRadius: "50%",
          cursor: "pointer", color: "rgba(255,255,255,0.6)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
