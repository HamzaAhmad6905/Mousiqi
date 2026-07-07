import { useState } from "react";
import { SONGS } from "../data/songs";
import type { Song } from "../data/songs";
import { usePlayer } from "../context/PlayerContext";
import { useUser } from "../context/UserContext";

interface GeneratedPlaylist {
  title: string;
  description: string;
  emoji: string;
  songs: Song[];
  color: string;
}

interface MoodMap {
  genres: string[];
  maxBpm?: number;
  minBpm?: number;
  era?: "old" | "new" | "all";
}

const MOOD_MAPPINGS: { keywords: string[]; map: MoodMap; title: (q: string) => string; desc: string; emoji: string; color: string }[] = [
  {
    keywords: ["relax", "chill", "calm", "peaceful", "sleep", "sleepy", "lofi", "ambient", "mellow", "soft"],
    map: { genres: ["Jazz", "Classical", "Indie"], maxBpm: 100 },
    title: () => `Chill Vibes`,
    desc: "Soft, calming music to help you unwind and de-stress.",
    emoji: "🌊", color: "#06b6d4",
  },
  {
    keywords: ["focus", "study", "work", "concentrate", "productive", "coding", "deep work", "homework"],
    map: { genres: ["Classical", "Electronic", "Jazz"], maxBpm: 110 },
    title: () => `Deep Focus`,
    desc: "Instrumental and low-vocal music to keep you in the zone.",
    emoji: "🧠", color: "#6366f1",
  },
  {
    keywords: ["happy", "joyful", "upbeat", "cheerful", "fun", "good mood", "positive", "sunshine"],
    map: { genres: ["Pop", "K-Pop", "Latin"], minBpm: 100 },
    title: () => `Happy Vibes ✨`,
    desc: "Feel-good bangers to boost your mood instantly.",
    emoji: "☀️", color: "#f59e0b",
  },
  {
    keywords: ["sad", "heartbreak", "lonely", "melancholy", "emotional", "cry", "breakup", "miss"],
    map: { genres: ["Indie", "R&B", "Pop"] },
    title: () => `Feels Hour`,
    desc: "Music to sit with your feelings — sometimes you just need to feel it.",
    emoji: "🌧️", color: "#8b5cf6",
  },
  {
    keywords: ["workout", "gym", "exercise", "run", "beast mode", "intense", "energy", "pump", "training"],
    map: { genres: ["Hip-Hop", "Rock", "Electronic"], minBpm: 120 },
    title: () => `Beast Mode 💪`,
    desc: "High-energy tracks to push you past your limits.",
    emoji: "💪", color: "#ef4444",
  },
  {
    keywords: ["party", "dance", "night out", "club", "banger", "hype", "weekend", "turn up"],
    map: { genres: ["Electronic", "Pop", "Latin", "K-Pop"], minBpm: 110 },
    title: () => `Party Mode 🎉`,
    desc: "Dance-floor certified bangers for your next night out.",
    emoji: "🎉", color: "#ec4899",
  },
  {
    keywords: ["romance", "romantic", "love", "date", "valentine", "crush", "flirty"],
    map: { genres: ["R&B", "Pop", "Latin"] },
    title: () => `Romantic Nights`,
    desc: "Smooth, sensual tracks for the perfect romantic setting.",
    emoji: "💕", color: "#ec4899",
  },
  {
    keywords: ["throwback", "retro", "classic", "nostalgic", "90s", "80s", "old school", "vintage"],
    map: { genres: ["Rock", "Pop", "Jazz"], era: "old" },
    title: () => `Throwback Hits`,
    desc: "Timeless classics that never go out of style.",
    emoji: "📼", color: "#f97316",
  },
  {
    keywords: ["hiphop", "hip hop", "rap", "trap", "drill", "bars", "flow"],
    map: { genres: ["Hip-Hop"] },
    title: () => `Hip-Hop Fire 🔥`,
    desc: "The hardest rap and hip-hop tracks in the game.",
    emoji: "🎤", color: "#f59e0b",
  },
  {
    keywords: ["latin", "salsa", "reggaeton", "spanish", "bachata", "merengue"],
    map: { genres: ["Latin", "Afrobeats"] },
    title: () => `Latin Fuego 🌶️`,
    desc: "Hot Latin rhythms to get your hips moving.",
    emoji: "🌶️", color: "#f97316",
  },
  {
    keywords: ["kpop", "k-pop", "korean", "bts", "blackpink", "kdramas"],
    map: { genres: ["K-Pop"] },
    title: () => `K-Pop Hits ⭐`,
    desc: "The best of Korean pop — addictive, polished, and unstoppable.",
    emoji: "⭐", color: "#d946ef",
  },
  {
    keywords: ["rock", "guitar", "metal", "alternative", "grunge", "band"],
    map: { genres: ["Rock"] },
    title: () => `Rock Anthems 🎸`,
    desc: "Guitar-driven bangers from rock legends old and new.",
    emoji: "🎸", color: "#ef4444",
  },
  {
    keywords: ["morning", "wake up", "sunrise", "fresh", "new day", "coffee"],
    map: { genres: ["Pop", "Indie", "Electronic"] },
    title: () => `Morning Energy`,
    desc: "The perfect soundtrack to kick-start your day.",
    emoji: "🌅", color: "#f59e0b",
  },
  {
    keywords: ["driving", "road trip", "highway", "car", "cruise", "travel"],
    map: { genres: ["Rock", "Pop", "Indie"] },
    title: () => `Road Trip Mix`,
    desc: "Windows down, volume up. The perfect driving companion.",
    emoji: "🚗", color: "#06b6d4",
  },
];

function analyzeMood(query: string): { match: typeof MOOD_MAPPINGS[0] | null; confidence: number } {
  const q = query.toLowerCase();
  let best: typeof MOOD_MAPPINGS[0] | null = null;
  let bestScore = 0;
  for (const m of MOOD_MAPPINGS) {
    const score = m.keywords.reduce((acc, kw) => acc + (q.includes(kw) ? 1 : 0), 0);
    if (score > bestScore) { bestScore = score; best = m; }
  }
  return { match: best, confidence: bestScore };
}

function generatePlaylist(query: string): GeneratedPlaylist | null {
  const { match } = analyzeMood(query);
  const map = match?.map ?? { genres: ["Pop", "Hip-Hop", "R&B"], minBpm: 90 };
  const titleFn = match?.title ?? (() => `Music for: "${query}"`);
  const desc = match?.desc ?? "A handpicked selection based on your vibe.";
  const emoji = match?.emoji ?? "🎵";
  const color = match?.color ?? "#a855f7";

  let filtered = SONGS.filter(s => map.genres.includes(s.genre));
  if (map.era === "old") {
    filtered = filtered.filter(s => s.year < 2010);
  }
  if (filtered.length < 5) filtered = SONGS.filter(s => map.genres.includes(s.genre));
  if (filtered.length < 5) filtered = SONGS.slice(0, 20);

  const shuffled = [...filtered].sort(() => Math.random() - 0.5).slice(0, 20);

  return { title: titleFn(query), description: desc, emoji, color, songs: shuffled };
}

const MOOD_PRESETS = [
  { label: "🌊 Chill", query: "relax chill calm" },
  { label: "🧠 Focus", query: "study focus work" },
  { label: "☀️ Happy", query: "happy upbeat cheerful" },
  { label: "💪 Workout", query: "workout gym energy" },
  { label: "🎉 Party", query: "party dance club" },
  { label: "💕 Romance", query: "romantic love" },
  { label: "🌧️ Sad", query: "sad heartbreak emotional" },
  { label: "📼 Throwback", query: "throwback retro 90s" },
  { label: "🎸 Rock", query: "rock guitar" },
  { label: "🔥 Hip-Hop", query: "hiphop rap" },
  { label: "🌶️ Latin", query: "latin reggaeton" },
  { label: "🚗 Road Trip", query: "driving road trip" },
];

const SUGGESTIONS = [
  "I need music to focus while coding",
  "Upbeat songs for my morning run",
  "Chill vibes for a lazy Sunday",
  "Hype playlist for the gym",
  "Romantic songs for a candlelit dinner",
  "Best hip-hop bangers right now",
  "Throwback classics from the 90s",
  "Late night driving playlist",
];

export default function AIMoodPage() {
  const [query, setQuery] = useState("");
  const [generated, setGenerated] = useState<GeneratedPlaylist | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const { play, currentSong, isPlaying, toggle } = usePlayer();
  const { createPlaylist, addToPlaylist, earnBadge } = useUser();

  const handleGenerate = async (q?: string) => {
    const finalQuery = q || query;
    if (!finalQuery.trim()) return;
    setQuery(finalQuery);
    setLoading(true);
    setSaved(false);
    setGenerated(null);
    await new Promise(r => setTimeout(r, 1200));
    const result = generatePlaylist(finalQuery);
    setGenerated(result);
    setLoading(false);
    earnBadge("ai_user");
    earnBadge("first_play");
  };

  const handleSave = () => {
    if (!generated) return;
    const pl = createPlaylist(generated.title, generated.description);
    generated.songs.forEach(s => addToPlaylist(pl.id, s));
    setSaved(true);
  };

  return (
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "clamp(24px, 4vw, 48px) clamp(16px, 4vw, 48px) 100px" }}>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(168,85,247,0.12)", border: "1px solid rgba(168,85,247,0.3)", borderRadius: "99px", padding: "6px 16px", marginBottom: "16px" }}>
          <span style={{ fontSize: "12px", fontWeight: "700", color: "#c084fc", letterSpacing: "1px" }}>AI-POWERED</span>
        </div>
        <h1 style={{ fontSize: "clamp(1.8rem, 5vw, 2.8rem)", fontWeight: "900", letterSpacing: "-1px", marginBottom: "10px", lineHeight: "1.1" }}>
          AI Mood{" "}
          <span style={{ background: "linear-gradient(135deg, #a855f7, #ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>DJ</span>
        </h1>
        <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "clamp(13px, 2vw, 15px)", lineHeight: "1.7", maxWidth: "500px" }}>
          Tell the AI what you're feeling or doing — it'll generate the perfect playlist for your vibe in seconds.
        </p>
      </div>

      {/* Mood Preset Grid */}
      {!generated && !loading && (
        <div style={{ marginBottom: "28px" }}>
          <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", fontWeight: "700", letterSpacing: "0.8px", marginBottom: "12px", textTransform: "uppercase" }}>Quick Moods</p>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 110px), 1fr))",
            gap: "8px",
          }}>
            {MOOD_PRESETS.map(p => (
              <button key={p.label} onClick={() => handleGenerate(p.query)} style={{
                padding: "10px 8px", borderRadius: "10px", textAlign: "center",
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)",
                color: "rgba(255,255,255,0.75)", fontSize: "13px", fontWeight: "600",
                cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.15)";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(168,85,247,0.35)";
                (e.currentTarget as HTMLElement).style.color = "#fff";
                (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.09)";
                (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.75)";
                (e.currentTarget as HTMLElement).style.transform = "none";
              }}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div style={{ marginBottom: "28px" }}>
        <div style={{ position: "relative" }}>
          <input
            type="text"
            placeholder="e.g. 'music to study at 2am' or 'morning run bangers'"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleGenerate()}
            style={{
              width: "100%", padding: "16px clamp(100px, 15vw, 140px) 16px 18px",
              background: "rgba(255,255,255,0.07)", border: "1px solid rgba(168,85,247,0.3)",
              borderRadius: "14px", color: "#fff", fontSize: "clamp(13px, 2vw, 15px)",
              outline: "none", fontFamily: "inherit", boxSizing: "border-box",
              transition: "border-color 0.2s",
            }}
            onFocus={e => (e.target as HTMLInputElement).style.borderColor = "rgba(168,85,247,0.7)"}
            onBlur={e => (e.target as HTMLInputElement).style.borderColor = "rgba(168,85,247,0.3)"}
          />
          <button onClick={() => handleGenerate()} disabled={loading || !query.trim()} style={{
            position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)",
            background: "linear-gradient(135deg, #a855f7, #ec4899)",
            color: "#fff", borderRadius: "10px", padding: "9px clamp(12px, 2vw, 18px)",
            border: "none", cursor: "pointer", fontSize: "13px", fontWeight: "700",
            fontFamily: "inherit", opacity: loading || !query.trim() ? 0.6 : 1,
            whiteSpace: "nowrap",
          }}>
            {loading ? "..." : "✨ Generate"}
          </button>
        </div>
      </div>

      {/* Suggestion chips — shown only before first generation */}
      {!generated && !loading && (
        <div style={{ marginBottom: "12px" }}>
          <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", fontWeight: "700", letterSpacing: "0.8px", marginBottom: "10px", textTransform: "uppercase" }}>Or try these</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {SUGGESTIONS.map(s => (
              <button key={s} onClick={() => handleGenerate(s)} style={{
                padding: "7px 13px", borderRadius: "99px",
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "rgba(255,255,255,0.6)", fontSize: "12px",
                cursor: "pointer", fontFamily: "inherit",
                transition: "all 0.15s",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.12)";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(168,85,247,0.3)";
                (e.currentTarget as HTMLElement).style.color = "#fff";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.1)";
                (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.6)";
              }}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{
            width: "64px", height: "64px", margin: "0 auto 20px",
            background: "linear-gradient(135deg, rgba(168,85,247,0.2), rgba(236,72,153,0.2))",
            borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
            animation: "spin 1s linear infinite",
          }}>
            <span style={{ fontSize: "28px" }}>✨</span>
          </div>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "16px", fontWeight: "600", marginBottom: "6px" }}>Analyzing your vibe...</p>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "13px" }}>Curating the perfect tracks for you</p>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* Generated result */}
      {generated && !loading && (
        <div style={{ animation: "fadeInUp 0.4s ease" }}>
          {/* Playlist header */}
          <div style={{
            background: "rgba(22,22,31,0.8)", borderRadius: "20px", padding: "clamp(16px, 3vw, 28px)",
            border: "1px solid rgba(255,255,255,0.07)", marginBottom: "24px",
          }}>
            <div style={{ display: "flex", gap: "clamp(14px, 3vw, 24px)", alignItems: "flex-start", flexWrap: "wrap" }}>
              <div style={{
                width: "clamp(70px, 12vw, 100px)", height: "clamp(70px, 12vw, 100px)", flexShrink: 0,
                borderRadius: "14px", background: `linear-gradient(135deg, ${generated.color}, ${generated.color}66)`,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: "clamp(2rem, 5vw, 3rem)",
              }}>{generated.emoji}</div>
              <div style={{ flex: 1, minWidth: "200px" }}>
                <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "6px" }}>AI Generated Playlist</div>
                <h2 style={{ fontSize: "clamp(1.2rem, 3vw, 1.6rem)", fontWeight: "900", marginBottom: "6px", letterSpacing: "-0.5px" }}>{generated.title}</h2>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", marginBottom: "16px", lineHeight: "1.6" }}>{generated.description}</p>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button onClick={() => play(generated.songs[0], generated.songs.slice(1))} style={{
                    background: "linear-gradient(135deg, #a855f7, #ec4899)",
                    color: "#fff", borderRadius: "99px", padding: "10px 22px",
                    border: "none", cursor: "pointer", fontFamily: "inherit",
                    fontSize: "13px", fontWeight: "700",
                    display: "flex", alignItems: "center", gap: "7px",
                  }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                    Play All
                  </button>
                  <button onClick={handleSave} disabled={saved} style={{
                    background: saved ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.08)",
                    border: `1px solid ${saved ? "rgba(16,185,129,0.4)" : "rgba(255,255,255,0.15)"}`,
                    color: saved ? "#10b981" : "#fff",
                    borderRadius: "99px", padding: "10px 18px",
                    cursor: saved ? "default" : "pointer", fontFamily: "inherit",
                    fontSize: "13px", fontWeight: "700",
                  }}>
                    {saved ? "✓ Saved" : "+ Save"}
                  </button>
                  <button onClick={() => { setGenerated(null); setQuery(""); }} style={{
                    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                    color: "rgba(255,255,255,0.6)", borderRadius: "99px", padding: "10px 18px",
                    cursor: "pointer", fontFamily: "inherit", fontSize: "13px", fontWeight: "600",
                  }}>New Vibe</button>
                  <button onClick={() => handleGenerate()} style={{
                    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                    color: "rgba(255,255,255,0.6)", borderRadius: "99px", padding: "10px 18px",
                    cursor: "pointer", fontFamily: "inherit", fontSize: "13px", fontWeight: "600",
                  }}>🔄 Shuffle</button>
                </div>
              </div>
            </div>
          </div>

          {/* Song list */}
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            {generated.songs.map((song, i) => {
              const active = currentSong?.id === song.id;
              return (
                <div key={song.externalId ?? song.id} style={{
                  display: "grid",
                  gridTemplateColumns: "24px 1fr auto",
                  gap: "12px", padding: "10px 12px", borderRadius: "10px",
                  background: active ? "rgba(168,85,247,0.12)" : "transparent",
                  cursor: "pointer", transition: "background 0.15s", alignItems: "center",
                }}
                onClick={() => active ? toggle() : play(song, generated.songs.filter((_, j) => j !== i))}
                onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)"; }}
                onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                  <span style={{ fontSize: "12px", color: active ? "#a855f7" : "rgba(255,255,255,0.3)", textAlign: "center" }}>
                    {active && isPlaying ? <svg width="12" height="12" viewBox="0 0 24 24" fill="#a855f7"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> : i + 1}
                  </span>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                    <div style={{ width: "38px", height: "38px", borderRadius: "8px", flexShrink: 0, background: `linear-gradient(135deg, ${song.color}, ${song.color}66)` }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "13px", fontWeight: "600", color: active ? "#a855f7" : "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.title}</div>
                      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.artist} · {song.genre}</div>
                    </div>
                  </div>
                  <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", flexShrink: 0 }}>{song.duration}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}
