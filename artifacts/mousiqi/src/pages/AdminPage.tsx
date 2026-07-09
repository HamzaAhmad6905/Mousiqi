import { useState, useEffect, useCallback, useRef } from "react";
import { SONGS, GENRES } from "../data/songs";
import type { Song } from "../data/songs";
import { mergeOverrides, type SongsOverrides } from "../hooks/useSongs";
import { useArtwork } from "../hooks/useArtwork";

// ── Types ────────────────────────────────────────────────────────────────────

interface SongRequest {
  id: string;
  title: string;
  artist: string;
  requestedBy: string;
  note: string;
  fileName?: string;
  fileSize?: number;
  status: "pending" | "approved" | "rejected";
  createdAt: number;
}

type Tab = "songs" | "categories" | "requests" | "google" | "credentials";

// ── All manageable categories ────────────────────────────────────────────────
const CATEGORIES: { id: string; label: string; emoji: string; genre?: string; isRisingStar?: boolean; filter: (s: Song) => boolean }[] = [
  { id: "rising",     label: "Rising Stars", emoji: "⭐", isRisingStar: true,  filter: s => !!s.isRisingStar },
  { id: "Pop",        label: "Pop",          emoji: "🎵", genre: "Pop",        filter: s => s.genre === "Pop" },
  { id: "Hip-Hop",    label: "Hip-Hop",      emoji: "🎤", genre: "Hip-Hop",    filter: s => s.genre === "Hip-Hop" },
  { id: "R&B",        label: "R&B",          emoji: "🎶", genre: "R&B",        filter: s => s.genre === "R&B" },
  { id: "Electronic", label: "Electronic",   emoji: "🎧", genre: "Electronic", filter: s => s.genre === "Electronic" },
  { id: "Rock",       label: "Rock",         emoji: "🎸", genre: "Rock",       filter: s => s.genre === "Rock" },
  { id: "Latin",      label: "Latin",        emoji: "💃", genre: "Latin",      filter: s => s.genre === "Latin" },
  { id: "K-Pop",      label: "K-Pop",        emoji: "✨", genre: "K-Pop",      filter: s => s.genre === "K-Pop" },
  { id: "Bollywood",  label: "Bollywood",    emoji: "🎬", genre: "Bollywood",  filter: s => s.genre === "Bollywood" },
  { id: "Urdu",       label: "Urdu",         emoji: "🌙", genre: "Urdu",       filter: s => s.genre === "Urdu" },
  { id: "Punjabi",    label: "Punjabi",      emoji: "🥁", genre: "Punjabi",    filter: s => s.genre === "Punjabi" },
  { id: "Ghazal",     label: "Ghazal",       emoji: "🌹", genre: "Ghazal",     filter: s => s.genre === "Ghazal" },
  { id: "Qawwali",    label: "Qawwali",      emoji: "🕌", genre: "Qawwali",    filter: s => s.genre === "Qawwali" },
  { id: "Sufi",       label: "Sufi",         emoji: "🌀", genre: "Sufi",       filter: s => s.genre === "Sufi" },
  { id: "Jazz",       label: "Jazz",         emoji: "🎷", genre: "Jazz",       filter: s => s.genre === "Jazz" },
  { id: "Classical",  label: "Classical",    emoji: "🎻", genre: "Classical",  filter: s => s.genre === "Classical" },
  { id: "Country",    label: "Country",      emoji: "🤠", genre: "Country",    filter: s => s.genre === "Country" },
  { id: "Indie",      label: "Indie",        emoji: "🌿", genre: "Indie",      filter: s => s.genre === "Indie" },
  { id: "Afrobeats",  label: "Afrobeats",    emoji: "🌍", genre: "Afrobeats",  filter: s => s.genre === "Afrobeats" || s.genre === "Afropop" },
  { id: "J-Pop",      label: "J-Pop",        emoji: "🌸", genre: "J-Pop",      filter: s => s.genre === "J-Pop" },
  { id: "Reggaeton",  label: "Reggaeton",    emoji: "🎺", genre: "Reggaeton",  filter: s => s.genre === "Reggaeton" },
  { id: "Alternative",label: "Alternative",  emoji: "🎵", genre: "Alternative",filter: s => s.genre === "Alternative" },
];

const inp: React.CSSProperties = {
  background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: "12px", padding: "13px 16px", color: "#fff", fontSize: "14px",
  outline: "none", fontFamily: "inherit", width: "100%", boxSizing: "border-box",
  transition: "border-color 0.2s",
};
const focusIn = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) =>
  (e.target.style.borderColor = "rgba(168,85,247,0.6)");
const focusOut = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) =>
  (e.target.style.borderColor = "rgba(255,255,255,0.12)");

// ── LoginPanel ────────────────────────────────────────────────────────────────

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
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user, password: pass }),
      });
      const data = await res.json() as { ok?: boolean; token?: string; error?: string };
      if (res.ok && data.token) { onLogin(data.token); }
      else { setError(data.error || "Invalid credentials."); }
    } catch { setError("Server error — try again."); }
    finally { setLoading(false); }
  }

  return (
    <div style={{ minHeight: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px", background: "#0a0a0f" }}>
      <div style={{ background: "linear-gradient(180deg,#1a1025,#0f0f1a)", border: "1px solid rgba(168,85,247,0.2)", borderRadius: "24px", padding: "40px", width: "100%", maxWidth: "400px" }}>
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ fontSize: "40px", marginBottom: "12px" }}>🔐</div>
          <h2 style={{ fontSize: "22px", fontWeight: "800", margin: "0 0 6px" }}>Admin Access</h2>
          <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)", margin: 0 }}>Restricted to administrators only.</p>
        </div>
        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <input type="text" placeholder="Username" value={user} onChange={e => setUser(e.target.value)} style={inp} onFocus={focusIn} onBlur={focusOut} />
          <input type="password" placeholder="Password" value={pass} onChange={e => setPass(e.target.value)} style={inp} onFocus={focusIn} onBlur={focusOut} />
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

// ── Song thumbnail with artwork ───────────────────────────────────────────────
function SongThumb({ song }: { song: Song }) {
  const artUrl = useArtwork(song.artist, song.title, song.imageUrl);
  const [err, setErr] = useState(false);
  return artUrl && !err
    ? <img src={artUrl} alt={song.title} onError={() => setErr(true)}
        style={{ width: "40px", height: "40px", borderRadius: "8px", objectFit: "cover", flexShrink: 0 }} />
    : <div style={{
        width: "40px", height: "40px", borderRadius: "8px", flexShrink: 0,
        background: `linear-gradient(135deg,${song.color},${song.color}66)`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="rgba(255,255,255,0.8)">
          <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
        </svg>
      </div>;
}

// ── SongFormModal ─────────────────────────────────────────────────────────────
interface SongFormProps {
  song?: Song | null;
  defaultGenre?: string;
  defaultIsRisingStar?: boolean;
  onSave: (data: Partial<Song>) => Promise<void>;
  onClose: () => void;
}

function SongFormModal({ song, defaultGenre, defaultIsRisingStar, onSave, onClose }: SongFormProps) {
  const [form, setForm] = useState({
    title: song?.title ?? "",
    artist: song?.artist ?? "",
    album: song?.album ?? "",
    genre: song?.genre ?? defaultGenre ?? "Pop",
    year: String(song?.year ?? new Date().getFullYear()),
    duration: song?.duration ?? "3:30",
    plays: song?.plays ?? "0",
    imageUrl: song?.imageUrl ?? "",
    color: song?.color ?? "#a855f7",
    language: song?.language ?? "",
    isRisingStar: song?.isRisingStar ?? defaultIsRisingStar ?? false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function set(k: string, v: string | boolean) {
    setForm(f => ({ ...f, [k]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.title.trim() || !form.artist.trim() || !form.genre.trim()) {
      setError("Title, artist, and genre are required.");
      return;
    }
    setSaving(true);
    try {
      const parts = form.duration.split(":").map(Number);
      const durationSec = (parts[0] ?? 0) * 60 + (parts[1] ?? 0);
      await onSave({
        title: form.title.trim(),
        artist: form.artist.trim(),
        album: form.album.trim() || form.title.trim(),
        genre: form.genre,
        year: parseInt(form.year, 10) || new Date().getFullYear(),
        duration: form.duration,
        durationSec,
        plays: form.plays || "0",
        imageUrl: form.imageUrl.trim() || undefined,
        color: form.color,
        language: form.language || undefined,
        isRisingStar: form.isRisingStar,
      });
    } catch { setError("Failed to save changes."); }
    finally { setSaving(false); }
  }

  const fieldLabel = (text: string) => (
    <label style={{ fontSize: "12px", fontWeight: "600", color: "rgba(255,255,255,0.45)", display: "block", marginBottom: "6px" }}>{text}</label>
  );

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 3000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }} onClick={onClose}>
      <div style={{ background: "linear-gradient(180deg,#1a1025,#0f0f1a)", border: "1px solid rgba(168,85,247,0.25)", borderRadius: "24px", padding: "32px", width: "100%", maxWidth: "520px", maxHeight: "90vh", overflowY: "auto", position: "relative" }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{ position: "absolute", top: "16px", right: "16px", background: "rgba(255,255,255,0.08)", border: "none", width: "32px", height: "32px", borderRadius: "50%", cursor: "pointer", color: "rgba(255,255,255,0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
        </button>

        <h2 style={{ margin: "0 0 24px", fontSize: "18px", fontWeight: "800" }}>{song ? "✏️ Edit Song" : "➕ Add New Song"}</h2>

        {/* Image URL — prominent at top */}
        <div style={{ marginBottom: "20px", padding: "16px", background: "rgba(168,85,247,0.06)", border: "1px solid rgba(168,85,247,0.2)", borderRadius: "14px" }}>
          <div style={{ display: "flex", gap: "12px", alignItems: "flex-start", marginBottom: "10px" }}>
            {form.imageUrl ? (
              <img src={form.imageUrl} alt="preview" style={{ width: "60px", height: "60px", borderRadius: "8px", objectFit: "cover", flexShrink: 0 }}
                onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
            ) : (
              <div style={{ width: "60px", height: "60px", borderRadius: "8px", background: form.color || "#a855f766", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <span style={{ fontSize: "24px" }}>🎵</span>
              </div>
            )}
            <div style={{ flex: 1 }}>
              {fieldLabel("🖼️ Artwork Image URL")}
              <input type="url" placeholder="https://example.com/album-art.jpg" value={form.imageUrl}
                onChange={e => set("imageUrl", e.target.value)} style={inp} onFocus={focusIn} onBlur={focusOut} />
              <p style={{ margin: "6px 0 0", fontSize: "11px", color: "rgba(255,255,255,0.35)" }}>
                Paste any direct image URL — YouTube thumbnail, Last.fm, Apple Music, etc.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              {fieldLabel("Song Title *")}
              <input type="text" placeholder="e.g. Blinding Lights" value={form.title} onChange={e => set("title", e.target.value)} style={inp} onFocus={focusIn} onBlur={focusOut} maxLength={100} />
            </div>
            <div>
              {fieldLabel("Artist *")}
              <input type="text" placeholder="e.g. The Weeknd" value={form.artist} onChange={e => set("artist", e.target.value)} style={inp} onFocus={focusIn} onBlur={focusOut} maxLength={100} />
            </div>
          </div>

          <div>
            {fieldLabel("Album")}
            <input type="text" placeholder="e.g. After Hours" value={form.album} onChange={e => set("album", e.target.value)} style={inp} onFocus={focusIn} onBlur={focusOut} maxLength={100} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
            <div>
              {fieldLabel("Genre *")}
              <select value={form.genre} onChange={e => set("genre", e.target.value)} style={{ ...inp, appearance: "none" }}>
                {GENRES.filter(g => g !== "All").map(g => <option key={g} value={g} style={{ background: "#1a1025" }}>{g}</option>)}
                {["Urdu", "Punjabi", "Ghazal", "Qawwali", "Sufi", "Afrobeats", "Afropop", "Latin", "Country", "Classical", "Jazz", "Alternative", "Reggaeton", "J-Pop"].map(g =>
                  !GENRES.includes(g) ? <option key={g} value={g} style={{ background: "#1a1025" }}>{g}</option> : null
                )}
              </select>
            </div>
            <div>
              {fieldLabel("Year")}
              <input type="number" placeholder="2024" value={form.year} onChange={e => set("year", e.target.value)} style={inp} onFocus={focusIn} onBlur={focusOut} min={1900} max={2030} />
            </div>
            <div>
              {fieldLabel("Duration")}
              <input type="text" placeholder="3:30" value={form.duration} onChange={e => set("duration", e.target.value)} style={inp} onFocus={focusIn} onBlur={focusOut} maxLength={7} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              {fieldLabel("Play Count")}
              <input type="text" placeholder="1.2B" value={form.plays} onChange={e => set("plays", e.target.value)} style={inp} onFocus={focusIn} onBlur={focusOut} maxLength={20} />
            </div>
            <div>
              {fieldLabel("Language")}
              <select value={form.language} onChange={e => set("language", e.target.value)} style={{ ...inp, appearance: "none" }}>
                <option value="" style={{ background: "#1a1025" }}>Auto-detect</option>
                {["English", "Urdu", "Punjabi", "Hindi", "Arabic", "Spanish", "French", "Portuguese", "Korean", "Japanese"].map(l =>
                  <option key={l} value={l} style={{ background: "#1a1025" }}>{l}</option>
                )}
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "12px", alignItems: "center" }}>
            <div>
              {fieldLabel("Accent Color")}
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <input type="color" value={form.color} onChange={e => set("color", e.target.value)}
                  style={{ width: "44px", height: "44px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.12)", cursor: "pointer", background: "transparent" }} />
                <input type="text" value={form.color} onChange={e => set("color", e.target.value)} style={{ ...inp, width: "auto", flex: 1 }} onFocus={focusIn} onBlur={focusOut} maxLength={9} />
              </div>
            </div>
            <div style={{ paddingTop: "20px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
                <input type="checkbox" checked={form.isRisingStar} onChange={e => set("isRisingStar", e.target.checked)}
                  style={{ width: "16px", height: "16px", accentColor: "#a855f7" }} />
                Rising Star ⭐
              </label>
            </div>
          </div>

          {error && <p style={{ fontSize: "13px", color: "#f87171", margin: 0 }}>{error}</p>}

          <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
            <button type="button" onClick={onClose} style={{
              flex: 1, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "99px", padding: "13px", color: "rgba(255,255,255,0.7)",
              cursor: "pointer", fontSize: "14px", fontWeight: "600", fontFamily: "inherit",
            }}>Cancel</button>
            <button type="submit" disabled={saving} style={{
              flex: 2, background: "linear-gradient(135deg,#a855f7,#ec4899)", color: "#fff",
              borderRadius: "99px", padding: "13px", border: "none",
              cursor: saving ? "not-allowed" : "pointer", fontSize: "14px", fontWeight: "700",
              fontFamily: "inherit", opacity: saving ? 0.8 : 1,
            }}>{saving ? "Saving..." : song ? "Save Changes" : "Add Song"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Main AdminPage ─────────────────────────────────────────────────────────────

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [tab, setTab] = useState<Tab>("songs");

  // ── Songs tab state ────────────────────────────────────────────────────────
  const [liveSongs, setLiveSongs] = useState<Song[]>(SONGS);
  const [songsLoading, setSongsLoading] = useState(false);
  const [songSearch, setSongSearch] = useState("");
  const [songGenre, setSongGenre] = useState("All");
  const [editingSong, setEditingSong] = useState<Song | null>(null);
  const [addingNew, setAddingNew] = useState(false);
  const [addingNewDefaultGenre, setAddingNewDefaultGenre] = useState<string | undefined>(undefined);
  const [addingNewIsRisingStar, setAddingNewIsRisingStar] = useState<boolean | undefined>(undefined);
  const [songsMsg, setSongsMsg] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<Song | null>(null);
  const [songPage, setSongPage] = useState(0);
  const PAGE_SIZE = 50;

  // ── Categories tab state ───────────────────────────────────────────────────
  const [selectedCatId, setSelectedCatId] = useState("rising");
  const [catSearch, setCatSearch] = useState("");

  // ── Requests tab state ─────────────────────────────────────────────────────
  const [requests, setRequests] = useState<SongRequest[]>([]);
  const [reqLoading, setReqLoading] = useState(false);
  const [reqFilter, setReqFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [actionMsg, setActionMsg] = useState("");

  // ── Google tab state ───────────────────────────────────────────────────────
  const [googleClientId, setGoogleClientId] = useState("");
  const [googleSaved, setGoogleSaved] = useState("");
  const [googleErr, setGoogleErr] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);

  // ── Credentials tab state ──────────────────────────────────────────────────
  const [credMsg, setCredMsg] = useState("");
  const [credErr, setCredErr] = useState("");

  // ── Load songs (merge static + overrides) ─────────────────────────────────
  const loadSongs = useCallback(async (t: string) => {
    setSongsLoading(true);
    try {
      const res = await fetch("/api/songs", { headers: { "x-admin-token": t } });
      if (res.ok) {
        const data = await res.json() as SongsOverrides;
        setLiveSongs(mergeOverrides(SONGS, data));
      }
    } catch { /* fallback to static */ }
    finally { setSongsLoading(false); }
  }, []);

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
      loadSongs(token);
      fetchRequests(token);
      fetchGoogleClientId();
    }
  }, [token, loadSongs, fetchRequests, fetchGoogleClientId]);

  // ── Filtered songs ─────────────────────────────────────────────────────────
  const filteredSongs = liveSongs.filter(s => {
    const q = songSearch.toLowerCase();
    const matchesSearch = !q || s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q) || s.album.toLowerCase().includes(q);
    const matchesGenre = songGenre === "All" || s.genre === songGenre;
    return matchesSearch && matchesGenre;
  });
  const pagedSongs = filteredSongs.slice(songPage * PAGE_SIZE, (songPage + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(filteredSongs.length / PAGE_SIZE);

  // ── Song CRUD helpers ──────────────────────────────────────────────────────
  async function saveSong(data: Partial<Song>) {
    if (editingSong) {
      const res = await fetch(`/api/songs/${editingSong.id}`, {
        method: "PUT", headers: { "Content-Type": "application/json", "x-admin-token": token },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update song");
      setSongsMsg(`✅ "${data.title || editingSong.title}" updated.`);
    } else {
      const res = await fetch("/api/songs", {
        method: "POST", headers: { "Content-Type": "application/json", "x-admin-token": token },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to add song");
      setSongsMsg(`✅ "${data.title}" added to the library.`);
    }
    setTimeout(() => setSongsMsg(""), 4000);
    setEditingSong(null);
    setAddingNew(false);
    setAddingNewDefaultGenre(undefined);
    setAddingNewIsRisingStar(undefined);
    loadSongs(token);
  }

  async function deleteSong(song: Song) {
    const res = await fetch(`/api/songs/${song.id}`, {
      method: "DELETE", headers: { "x-admin-token": token },
    });
    if (res.ok) {
      setSongsMsg(`🗑 "${song.title}" removed.`);
      setTimeout(() => setSongsMsg(""), 3000);
      loadSongs(token);
    }
    setConfirmDelete(null);
  }

  async function updateStatus(id: string, status: "approved" | "rejected") {
    setActionMsg("");
    const res = await fetch(`/api/requests/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json", "x-admin-token": token },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
      setActionMsg(`✅ Request ${status}.`);
      setTimeout(() => setActionMsg(""), 3000);
    }
  }

  async function deleteRequest(id: string) {
    const res = await fetch(`/api/requests/${id}`, { method: "DELETE", headers: { "x-admin-token": token } });
    if (res.ok) setRequests(prev => prev.filter(r => r.id !== id));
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

  const pendingCount = requests.filter(r => r.status === "pending").length;
  const filteredRequests = reqFilter === "all" ? requests : requests.filter(r => r.status === reqFilter);

  if (!token) return <LoginPanel onLogin={setToken} />;

  const tabBtn = (id: Tab, label: string, badge = 0) => (
    <button key={id} onClick={() => setTab(id)} style={{
      flex: 1, padding: "10px 8px", borderRadius: "10px", border: "none", cursor: "pointer",
      background: tab === id ? "rgba(168,85,247,0.2)" : "transparent",
      color: tab === id ? "#a855f7" : "rgba(255,255,255,0.5)",
      fontSize: "12px", fontWeight: "700", fontFamily: "inherit", transition: "all 0.15s",
      display: "flex", alignItems: "center", justifyContent: "center", gap: "5px", whiteSpace: "nowrap",
    }}>
      {label}
      {badge > 0 && <span style={{ background: "#ef4444", color: "#fff", borderRadius: "99px", padding: "1px 6px", fontSize: "10px", fontWeight: "800" }}>{badge}</span>}
    </button>
  );

  return (
    <div style={{ minHeight: "100%", padding: "40px clamp(16px,4vw,60px)", background: "#0a0a0f" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "28px" }}>
          <div style={{ fontSize: "28px" }}>🔐</div>
          <div>
            <h1 style={{ fontSize: "24px", fontWeight: "900", margin: 0 }}>Admin Panel</h1>
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", margin: 0 }}>Mousiqi Dashboard</p>
          </div>
          <button onClick={() => setToken("")} style={{
            marginLeft: "auto", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "99px", padding: "8px 16px", color: "rgba(255,255,255,0.6)",
            cursor: "pointer", fontFamily: "inherit", fontSize: "13px",
          }}>Sign out</button>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "4px", marginBottom: "28px", background: "rgba(255,255,255,0.04)", borderRadius: "14px", padding: "4px", flexWrap: "wrap" }}>
          {tabBtn("songs", "🎵 Songs")}
          {tabBtn("categories", "📂 Categories")}
          {tabBtn("requests", "📋 Requests", pendingCount)}
          {tabBtn("google", "🔑 Google")}
          {tabBtn("credentials", "🛡️ Credentials")}
        </div>

        {/* ── Categories Tab ── */}
        {tab === "categories" && (() => {
          const cat = CATEGORIES.find(c => c.id === selectedCatId) ?? CATEGORIES[0];
          const catSongs = liveSongs.filter(cat.filter).filter(s => {
            const q = catSearch.toLowerCase();
            return !q || s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q);
          });
          return (
            <div>
              {/* Category chips */}
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
                {CATEGORIES.map(c => {
                  const count = liveSongs.filter(c.filter).length;
                  const active = c.id === selectedCatId;
                  return (
                    <button key={c.id} onClick={() => { setSelectedCatId(c.id); setCatSearch(""); }} style={{
                      padding: "7px 14px", borderRadius: "99px", border: "1px solid",
                      borderColor: active ? "rgba(168,85,247,0.6)" : "rgba(255,255,255,0.1)",
                      background: active ? "rgba(168,85,247,0.18)" : "rgba(255,255,255,0.03)",
                      color: active ? "#c084fc" : "rgba(255,255,255,0.55)",
                      cursor: "pointer", fontSize: "12px", fontWeight: "700", fontFamily: "inherit",
                      display: "flex", alignItems: "center", gap: "5px", transition: "all 0.15s",
                    }}>
                      <span>{c.emoji}</span>
                      <span>{c.label}</span>
                      <span style={{
                        background: active ? "rgba(168,85,247,0.3)" : "rgba(255,255,255,0.08)",
                        borderRadius: "99px", padding: "1px 7px", fontSize: "10px",
                        color: active ? "#e9d5ff" : "rgba(255,255,255,0.4)",
                      }}>{count}</span>
                    </button>
                  );
                })}
              </div>

              {/* Category header + actions */}
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", flexWrap: "wrap" }}>
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "800" }}>
                  {cat.emoji} {cat.label}
                  <span style={{ fontSize: "13px", fontWeight: "500", color: "rgba(255,255,255,0.4)", marginLeft: "8px" }}>
                    {catSongs.length} song{catSongs.length !== 1 ? "s" : ""}
                  </span>
                </h3>
                <input
                  type="text"
                  placeholder={`Search in ${cat.label}…`}
                  value={catSearch}
                  onChange={e => setCatSearch(e.target.value)}
                  style={{ ...inp, flex: 1, minWidth: "150px", padding: "8px 12px", fontSize: "13px" }}
                  onFocus={focusIn} onBlur={focusOut}
                />
                <button onClick={() => {
                  setEditingSong(null);
                  setAddingNew(true);
                  setAddingNewDefaultGenre(cat.genre);
                  setAddingNewIsRisingStar(cat.isRisingStar);
                }} style={{
                  background: "linear-gradient(135deg,#a855f7,#ec4899)", color: "#fff",
                  borderRadius: "12px", padding: "9px 18px", border: "none",
                  cursor: "pointer", fontSize: "13px", fontWeight: "700", fontFamily: "inherit", whiteSpace: "nowrap",
                }}>➕ Add to {cat.label}</button>
              </div>

              {songsMsg && <p style={{ fontSize: "12px", color: "#4ade80", marginBottom: "12px" }}>{songsMsg}</p>}

              {/* Song list */}
              {songsLoading ? (
                <div style={{ textAlign: "center", padding: "60px 0", color: "rgba(255,255,255,0.3)" }}>Loading…</div>
              ) : catSongs.length === 0 ? (
                <div style={{ textAlign: "center", padding: "60px 0" }}>
                  <div style={{ fontSize: "40px", marginBottom: "12px" }}>{cat.emoji}</div>
                  <p style={{ color: "rgba(255,255,255,0.35)", margin: "0 0 16px" }}>
                    {catSearch ? "No songs match your search." : `No songs in ${cat.label} yet.`}
                  </p>
                  {!catSearch && (
                    <button onClick={() => {
                      setEditingSong(null);
                      setAddingNew(true);
                      setAddingNewDefaultGenre(cat.genre);
                      setAddingNewIsRisingStar(cat.isRisingStar);
                    }} style={{
                      background: "linear-gradient(135deg,#a855f7,#ec4899)", color: "#fff",
                      borderRadius: "12px", padding: "10px 22px", border: "none",
                      cursor: "pointer", fontSize: "13px", fontWeight: "700", fontFamily: "inherit",
                    }}>➕ Add First Song to {cat.label}</button>
                  )}
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  {catSongs.map(song => (
                    <div key={song.id} style={{
                      display: "flex", alignItems: "center", gap: "10px",
                      padding: "8px 12px", borderRadius: "10px",
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.05)",
                      transition: "background 0.15s",
                    }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)"}
                    >
                      <SongThumb song={song} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: "13px", fontWeight: "600", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {song.title}
                          {song.isRisingStar && <span style={{ marginLeft: "6px", fontSize: "11px" }}>⭐</span>}
                        </div>
                        <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.artist}</div>
                      </div>
                      <span style={{
                        fontSize: "10px", padding: "3px 9px", borderRadius: "99px", whiteSpace: "nowrap",
                        background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.4)",
                      }}>{song.genre}</span>
                      <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", width: "36px", textAlign: "center" }}>{song.year}</span>
                      <button onClick={() => { setEditingSong(song); setAddingNew(false); setAddingNewDefaultGenre(undefined); setAddingNewIsRisingStar(undefined); }} title="Edit song" style={{
                        background: "rgba(168,85,247,0.12)", border: "1px solid rgba(168,85,247,0.25)",
                        borderRadius: "8px", padding: "5px 10px", color: "#a855f7",
                        cursor: "pointer", fontSize: "12px", fontFamily: "inherit", fontWeight: "700",
                      }}>✏️</button>
                      <button onClick={() => setConfirmDelete(song)} title="Delete song" style={{
                        background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)",
                        borderRadius: "8px", padding: "5px 10px", color: "#f87171",
                        cursor: "pointer", fontSize: "12px", fontFamily: "inherit",
                      }}>🗑</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* ── Songs Tab ── */}
        {tab === "songs" && (
          <div>
            {/* Toolbar */}
            <div style={{ display: "flex", gap: "10px", marginBottom: "16px", flexWrap: "wrap", alignItems: "center" }}>
              <input
                type="text"
                placeholder="Search songs, artists…"
                value={songSearch}
                onChange={e => { setSongSearch(e.target.value); setSongPage(0); }}
                style={{ ...inp, flex: 1, minWidth: "180px", padding: "10px 14px" }}
                onFocus={focusIn} onBlur={focusOut}
              />
              <select
                value={songGenre}
                onChange={e => { setSongGenre(e.target.value); setSongPage(0); }}
                style={{ ...inp, width: "auto", padding: "10px 14px", appearance: "none" }}
              >
                {["All", ...GENRES.filter(g => g !== "All"), "Urdu", "Punjabi", "Ghazal", "Qawwali", "Sufi"].map(g =>
                  <option key={g} value={g} style={{ background: "#1a1025" }}>{g}</option>
                )}
              </select>
              <button onClick={() => { setEditingSong(null); setAddingNew(true); setAddingNewDefaultGenre(undefined); setAddingNewIsRisingStar(undefined); }} style={{
                background: "linear-gradient(135deg,#a855f7,#ec4899)", color: "#fff",
                borderRadius: "12px", padding: "10px 20px", border: "none",
                cursor: "pointer", fontSize: "13px", fontWeight: "700", fontFamily: "inherit", whiteSpace: "nowrap",
              }}>➕ Add Song</button>
            </div>

            {/* Stats + feedback */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>
                {filteredSongs.length} song{filteredSongs.length !== 1 ? "s" : ""} {songSearch || songGenre !== "All" ? "(filtered)" : "in library"}
              </span>
              {songsMsg && <span style={{ fontSize: "12px", color: "#4ade80" }}>{songsMsg}</span>}
            </div>

            {/* Song list */}
            {songsLoading ? (
              <div style={{ textAlign: "center", padding: "60px 0", color: "rgba(255,255,255,0.3)" }}>Loading…</div>
            ) : filteredSongs.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0" }}>
                <div style={{ fontSize: "36px", marginBottom: "10px" }}>🔍</div>
                <p style={{ color: "rgba(255,255,255,0.35)", margin: 0 }}>No songs match your search.</p>
              </div>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  {pagedSongs.map(song => (
                    <div key={song.id} style={{
                      display: "flex", alignItems: "center", gap: "10px",
                      padding: "8px 12px", borderRadius: "10px",
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.05)",
                      transition: "background 0.15s",
                    }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)"}
                    >
                      <SongThumb song={song} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: "13px", fontWeight: "600", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.title}</div>
                        <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.artist}</div>
                      </div>
                      <span style={{
                        fontSize: "10px", padding: "3px 9px", borderRadius: "99px", whiteSpace: "nowrap",
                        background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.4)",
                      }}>{song.genre}</span>
                      <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", width: "36px", textAlign: "center" }}>{song.year}</span>
                      {song.imageUrl
                        ? <span title="Has custom artwork" style={{ fontSize: "14px" }}>🖼️</span>
                        : <span title="Using auto artwork" style={{ fontSize: "14px", opacity: 0.3 }}>🖼️</span>
                      }
                      <button onClick={() => { setEditingSong(song); setAddingNew(false); setAddingNewDefaultGenre(undefined); setAddingNewIsRisingStar(undefined); }} title="Edit song" style={{
                        background: "rgba(168,85,247,0.12)", border: "1px solid rgba(168,85,247,0.25)",
                        borderRadius: "8px", padding: "5px 10px", color: "#a855f7",
                        cursor: "pointer", fontSize: "12px", fontFamily: "inherit", fontWeight: "700",
                      }}>✏️</button>
                      <button onClick={() => setConfirmDelete(song)} title="Delete song" style={{
                        background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.2)",
                        borderRadius: "8px", padding: "5px 10px", color: "#f87171",
                        cursor: "pointer", fontSize: "12px", fontFamily: "inherit",
                      }}>🗑</button>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div style={{ display: "flex", gap: "8px", justifyContent: "center", alignItems: "center", marginTop: "16px" }}>
                    <button onClick={() => setSongPage(p => Math.max(0, p - 1))} disabled={songPage === 0} style={{
                      background: "rgba(255,255,255,0.08)", border: "none", borderRadius: "8px",
                      padding: "6px 14px", color: songPage === 0 ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.7)",
                      cursor: songPage === 0 ? "default" : "pointer", fontFamily: "inherit", fontSize: "13px",
                    }}>← Prev</button>
                    <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)" }}>
                      {songPage + 1} / {totalPages}
                    </span>
                    <button onClick={() => setSongPage(p => Math.min(totalPages - 1, p + 1))} disabled={songPage === totalPages - 1} style={{
                      background: "rgba(255,255,255,0.08)", border: "none", borderRadius: "8px",
                      padding: "6px 14px", color: songPage === totalPages - 1 ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.7)",
                      cursor: songPage === totalPages - 1 ? "default" : "pointer", fontFamily: "inherit", fontSize: "13px",
                    }}>Next →</button>
                  </div>
                )}
              </>
            )}

            {/* Note about persistence */}
            <div style={{ marginTop: "20px", padding: "12px 16px", background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: "10px" }}>
              <p style={{ margin: 0, fontSize: "12px", color: "rgba(245,158,11,0.8)", lineHeight: "1.6" }}>
                ⚠️ Song changes are stored in server memory and reset on restart. Add database persistence for permanent storage.
              </p>
            </div>
          </div>
        )}

        {/* ── Requests Tab ── */}
        {tab === "requests" && (
          <div>
            <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
              {(["all", "pending", "approved", "rejected"] as const).map(f => (
                <button key={f} onClick={() => setReqFilter(f)} style={{
                  padding: "7px 16px", borderRadius: "99px", border: "1px solid",
                  borderColor: reqFilter === f ? "rgba(168,85,247,0.5)" : "rgba(255,255,255,0.1)",
                  background: reqFilter === f ? "rgba(168,85,247,0.15)" : "transparent",
                  color: reqFilter === f ? "#a855f7" : "rgba(255,255,255,0.5)",
                  cursor: "pointer", fontSize: "12px", fontWeight: "700", fontFamily: "inherit", textTransform: "capitalize",
                }}>
                  {f === "all" ? `All (${requests.length})` : `${f.charAt(0).toUpperCase() + f.slice(1)} (${requests.filter(r => r.status === f).length})`}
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
              <div style={{ textAlign: "center", padding: "60px 0", color: "rgba(255,255,255,0.3)" }}>Loading…</div>
            ) : filteredRequests.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0" }}>
                <div style={{ fontSize: "40px", marginBottom: "12px" }}>🎵</div>
                <p style={{ color: "rgba(255,255,255,0.35)", margin: 0 }}>
                  {reqFilter === "all" ? "No song requests yet." : `No ${reqFilter} requests.`}
                </p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {filteredRequests.map(req => (
                  <div key={req.id} style={{
                    background: req.status === "approved" ? "rgba(74,222,128,0.06)" : req.status === "rejected" ? "rgba(248,113,113,0.06)" : "rgba(22,22,31,0.8)",
                    border: `1px solid ${req.status === "approved" ? "rgba(74,222,128,0.2)" : req.status === "rejected" ? "rgba(248,113,113,0.2)" : "rgba(255,255,255,0.07)"}`,
                    borderRadius: "16px", padding: "18px 20px",
                  }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px", flexWrap: "wrap" }}>
                          <span style={{ fontSize: "15px", fontWeight: "700" }}>{req.title}</span>
                          <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>by {req.artist}</span>
                          <span style={{
                            fontSize: "10px", fontWeight: "800", padding: "2px 8px", borderRadius: "99px",
                            background: req.status === "approved" ? "rgba(74,222,128,0.15)" : req.status === "rejected" ? "rgba(248,113,113,0.15)" : "rgba(168,85,247,0.15)",
                            color: req.status === "approved" ? "#4ade80" : req.status === "rejected" ? "#f87171" : "#c084fc",
                            textTransform: "uppercase", letterSpacing: "0.5px",
                          }}>{req.status}</span>
                        </div>
                        <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginBottom: "4px" }}>
                          By <strong style={{ color: "rgba(255,255,255,0.6)" }}>{req.requestedBy}</strong>
                          {" · "}{new Date(req.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                        </div>
                        {req.note && (
                          <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", fontStyle: "italic", background: "rgba(255,255,255,0.04)", borderRadius: "8px", padding: "8px 10px", marginBottom: "6px" }}>
                            "{req.note}"
                          </div>
                        )}
                        {req.fileName && (
                          <div style={{ fontSize: "11px", color: "rgba(168,85,247,0.8)", display: "flex", alignItems: "center", gap: "4px" }}>
                            <span>📎</span>
                            <span>{req.fileName}</span>
                            {req.fileSize && <span style={{ color: "rgba(255,255,255,0.3)" }}>({(req.fileSize / 1024 / 1024).toFixed(1)} MB)</span>}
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

        {/* ── Google Tab ── */}
        {tab === "google" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ background: "linear-gradient(135deg,rgba(66,133,244,0.1),rgba(52,168,83,0.1))", border: "1px solid rgba(66,133,244,0.25)", borderRadius: "20px", padding: "28px" }}>
              <h3 style={{ margin: "0 0 6px", fontSize: "17px", fontWeight: "800" }}>🔑 Google Sign-In Setup</h3>
              <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.55)", margin: "0 0 20px", lineHeight: "1.7" }}>
                Enable "Continue with Google" sign-in for all users. Paste your OAuth Client ID below.
              </p>
              <form onSubmit={handleGoogleSave} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: "600", color: "rgba(255,255,255,0.45)", display: "block", marginBottom: "6px" }}>Google OAuth Client ID</label>
                  <input type="text" placeholder="123456789-abc....apps.googleusercontent.com" value={googleClientId} onChange={e => setGoogleClientId(e.target.value)} style={inp} onFocus={focusIn} onBlur={focusOut} />
                </div>
                {googleErr && <p style={{ fontSize: "13px", color: "#f87171", margin: 0 }}>{googleErr}</p>}
                {googleSaved && <p style={{ fontSize: "13px", color: "#4ade80", margin: 0 }}>{googleSaved}</p>}
                <button type="submit" disabled={googleLoading} style={{
                  background: "linear-gradient(135deg,#4285F4,#34A853)", color: "#fff", borderRadius: "99px",
                  padding: "13px", border: "none", cursor: googleLoading ? "not-allowed" : "pointer",
                  fontSize: "14px", fontWeight: "700", fontFamily: "inherit", opacity: googleLoading ? 0.8 : 1,
                }}>{googleLoading ? "Saving..." : "Save Google Client ID"}</button>
              </form>
            </div>

            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "20px", padding: "28px" }}>
              <h4 style={{ margin: "0 0 14px", fontSize: "15px", fontWeight: "700" }}>📋 Setup Guide</h4>
              <ol style={{ margin: 0, paddingLeft: "20px", color: "rgba(255,255,255,0.6)", fontSize: "13px", lineHeight: "2.2" }}>
                <li>Go to <a href="https://console.cloud.google.com" target="_blank" rel="noreferrer" style={{ color: "#a855f7" }}>console.cloud.google.com</a></li>
                <li>Create / select a project → <strong style={{ color: "#fff" }}>APIs &amp; Services → Credentials</strong></li>
                <li>Click <strong style={{ color: "#fff" }}>Create Credentials → OAuth 2.0 Client ID → Web application</strong></li>
                <li>Add your domain to <strong style={{ color: "#fff" }}>Authorised JavaScript origins</strong></li>
                <li>Copy the Client ID and paste above — users can now sign in with Google</li>
              </ol>
              <div style={{ marginTop: "16px", padding: "12px 16px", background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: "10px" }}>
                <p style={{ margin: 0, fontSize: "12px", color: "rgba(245,158,11,0.8)", lineHeight: "1.6" }}>
                  ⚠️ For permanent storage, set <code style={{ background: "rgba(255,255,255,0.08)", padding: "1px 5px", borderRadius: "3px" }}>GOOGLE_CLIENT_ID</code> in Replit Secrets.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── Credentials Tab ── */}
        {tab === "credentials" && (
          <div style={{ background: "linear-gradient(180deg,#1a1025,#0f0f1a)", border: "1px solid rgba(168,85,247,0.2)", borderRadius: "20px", padding: "32px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: "700", margin: "0 0 6px" }}>🛡️ Admin Credentials</h3>
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", margin: "0 0 24px", lineHeight: "1.6" }}>
              Set <code style={{ background: "rgba(255,255,255,0.08)", padding: "2px 6px", borderRadius: "4px" }}>ADMIN_USERNAME</code> and <code style={{ background: "rgba(255,255,255,0.08)", padding: "2px 6px", borderRadius: "4px" }}>ADMIN_PASSWORD</code> in Replit Secrets for permanent credentials.
            </p>
            <div style={{ padding: "16px 20px", background: "rgba(74,222,128,0.06)", border: "1px solid rgba(74,222,128,0.2)", borderRadius: "12px" }}>
              <p style={{ margin: 0, fontSize: "13px", color: "rgba(74,222,128,0.9)", lineHeight: "1.7" }}>
                ✅ You are currently logged in. To change your password, update the <code style={{ background: "rgba(255,255,255,0.08)", padding: "1px 5px", borderRadius: "3px" }}>ADMIN_PASSWORD</code> secret in Replit Secrets and restart the server — your new password will take effect immediately.
              </p>
            </div>
            <div style={{ marginTop: "20px", padding: "16px 20px", background: "rgba(168,85,247,0.06)", border: "1px solid rgba(168,85,247,0.2)", borderRadius: "12px" }}>
              <h4 style={{ margin: "0 0 10px", fontSize: "14px", fontWeight: "700" }}>📧 Email Notifications</h4>
              <p style={{ margin: 0, fontSize: "13px", color: "rgba(255,255,255,0.5)", lineHeight: "1.7" }}>
                Set <code style={{ background: "rgba(255,255,255,0.08)", padding: "1px 5px", borderRadius: "3px" }}>GMAIL_APP_PASSWORD</code> in Replit Secrets to receive email notifications at <strong style={{ color: "#fff" }}>mousiqi.stream@gmail.com</strong> for every new song request.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── Song Add/Edit Modal ── */}
      {(editingSong !== null || addingNew) && (
        <SongFormModal
          song={editingSong}
          defaultGenre={addingNewDefaultGenre}
          defaultIsRisingStar={addingNewIsRisingStar}
          onSave={saveSong}
          onClose={() => { setEditingSong(null); setAddingNew(false); setAddingNewDefaultGenre(undefined); setAddingNewIsRisingStar(undefined); }}
        />
      )}

      {/* ── Delete Confirmation ── */}
      {confirmDelete && (
        <div style={{ position: "fixed", inset: 0, zIndex: 3000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}
          onClick={() => setConfirmDelete(null)}>
          <div style={{ background: "linear-gradient(180deg,#1a1025,#0f0f1a)", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "20px", padding: "32px", maxWidth: "400px", width: "100%", textAlign: "center" }}
            onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: "40px", marginBottom: "12px" }}>🗑️</div>
            <h3 style={{ fontSize: "18px", fontWeight: "800", margin: "0 0 8px" }}>Remove Song?</h3>
            <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.55)", margin: "0 0 24px", lineHeight: "1.6" }}>
              "<strong style={{ color: "#fff" }}>{confirmDelete.title}</strong>" by {confirmDelete.artist} will be removed from the library.
            </p>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => setConfirmDelete(null)} style={{
                flex: 1, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: "99px", padding: "13px", color: "rgba(255,255,255,0.7)",
                cursor: "pointer", fontSize: "14px", fontWeight: "600", fontFamily: "inherit",
              }}>Cancel</button>
              <button onClick={() => deleteSong(confirmDelete)} style={{
                flex: 1, background: "linear-gradient(135deg,#ef4444,#f97316)", color: "#fff",
                borderRadius: "99px", padding: "13px", border: "none",
                cursor: "pointer", fontSize: "14px", fontWeight: "700", fontFamily: "inherit",
              }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
