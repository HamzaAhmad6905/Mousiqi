import { useRef } from "react";
import { SONGS } from "../data/songs";
import { usePlayer } from "../context/PlayerContext";

const PLAYLISTS = [
  { name: "Today's Top Hits", desc: "The biggest songs right now", gradient: "linear-gradient(135deg, #a855f7, #7c3aed)", emoji: "🔥", songs: SONGS.filter(s => s.genre === "Pop").slice(0, 10) },
  { name: "Chill Vibes", desc: "Relax and unwind", gradient: "linear-gradient(135deg, #06b6d4, #3b82f6)", emoji: "🌊", songs: SONGS.filter(s => s.genre === "Indie").slice(0, 10) },
  { name: "Rap Caviar", desc: "Hip-hop's finest", gradient: "linear-gradient(135deg, #f59e0b, #ef4444)", emoji: "💎", songs: SONGS.filter(s => s.genre === "Hip-Hop").slice(0, 10) },
  { name: "Electronic Dreams", desc: "Pulse of the machine", gradient: "linear-gradient(135deg, #10b981, #06b6d4)", emoji: "⚡", songs: SONGS.filter(s => s.genre === "Electronic") },
  { name: "R&B Soul", desc: "Timeless rhythm & blues", gradient: "linear-gradient(135deg, #ec4899, #a855f7)", emoji: "🎵", songs: SONGS.filter(s => s.genre === "R&B") },
  { name: "Indie Spotlight", desc: "Hidden gems & rising stars", gradient: "linear-gradient(135deg, #f97316, #eab308)", emoji: "✨", songs: SONGS.filter(s => s.genre === "Indie") },
  { name: "Workout Beast", desc: "Push your limits", gradient: "linear-gradient(135deg, #ef4444, #f97316)", emoji: "💪", songs: SONGS.filter(s => ["Hip-Hop", "Electronic", "Rock"].includes(s.genre)) },
  { name: "Deep Focus", desc: "Music for concentration", gradient: "linear-gradient(135deg, #6366f1, #8b5cf6)", emoji: "🧠", songs: SONGS.filter(s => s.genre === "Classical") },
  { name: "K-Pop Hits", desc: "Best of K-Pop", gradient: "linear-gradient(135deg, #d946ef, #ec4899)", emoji: "⭐", songs: SONGS.filter(s => s.genre === "K-Pop") },
  { name: "Latin Fuego", desc: "Hottest Latin tracks", gradient: "linear-gradient(135deg, #f97316, #f59e0b)", emoji: "🌶️", songs: SONGS.filter(s => s.genre === "Latin") },
];

function PlaylistCard({ playlist }: { playlist: typeof PLAYLISTS[0] }) {
  const { play } = usePlayer();

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playlist.songs.length > 0) {
      play(playlist.songs[0], playlist.songs.slice(1));
    }
  };

  return (
    <div style={{
      flexShrink: 0, width: "180px",
      background: "rgba(22,22,31,0.8)",
      borderRadius: "16px", padding: "14px",
      border: "1px solid rgba(255,255,255,0.06)",
      cursor: "pointer",
      transition: "transform 0.2s ease, box-shadow 0.2s ease",
      position: "relative", overflow: "hidden",
    }}
    onMouseEnter={e => {
      const el = e.currentTarget as HTMLElement;
      el.style.transform = "translateY(-6px)";
      el.style.boxShadow = "0 16px 40px rgba(0,0,0,0.5)";
      const btn = el.querySelector(".play-btn") as HTMLElement;
      if (btn) { btn.style.opacity = "1"; btn.style.transform = "translateY(0)"; }
    }}
    onMouseLeave={e => {
      const el = e.currentTarget as HTMLElement;
      el.style.transform = "translateY(0)";
      el.style.boxShadow = "none";
      const btn = el.querySelector(".play-btn") as HTMLElement;
      if (btn) { btn.style.opacity = "0"; btn.style.transform = "translateY(8px)"; }
    }}>
      <div style={{
        width: "100%", aspectRatio: "1", borderRadius: "10px",
        background: playlist.gradient,
        marginBottom: "12px",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: "2.8rem", position: "relative",
      }}>
        {playlist.emoji}
        <button className="play-btn" onClick={handlePlay} style={{
          position: "absolute", bottom: "8px", right: "8px",
          width: "38px", height: "38px", borderRadius: "50%",
          background: "linear-gradient(135deg, #a855f7, #ec4899)",
          border: "none", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          opacity: 0, transform: "translateY(8px)",
          transition: "opacity 0.2s ease, transform 0.2s ease",
          boxShadow: "0 4px 16px rgba(0,0,0,0.4)",
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
        </button>
      </div>
      <div style={{ fontSize: "13px", fontWeight: "700", marginBottom: "4px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {playlist.name}
      </div>
      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", marginBottom: "4px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{playlist.desc}</div>
      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)" }}>{playlist.songs.length} tracks</div>
    </div>
  );
}

export default function FeaturedPlaylists() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    scrollRef.current?.scrollBy({ left: dir === "left" ? -400 : 400, behavior: "smooth" });
  };

  return (
    <section style={{ padding: "80px 0", background: "linear-gradient(180deg, #0a0a0f 0%, #0d0814 100%)" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 5vw, 60px)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "28px" }}>
          <div>
            <div className="section-label">Playlists</div>
            <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2rem)", fontWeight: "800", letterSpacing: "-0.5px" }}>Your next favorite</h2>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            {(["left", "right"] as const).map(dir => (
              <button key={dir} onClick={() => scroll(dir)} style={{
                width: "38px", height: "38px", borderRadius: "50%",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.12)",
                cursor: "pointer", color: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "background 0.2s",
              }}
              onMouseEnter={e => (e.currentTarget.style.background = "rgba(168,85,247,0.3)")}
              onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.08)")}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  {dir === "left" ? <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/> : <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>}
                </svg>
              </button>
            ))}
          </div>
        </div>

        <div ref={scrollRef} className="scroll-container">
          {PLAYLISTS.map((p, i) => <PlaylistCard key={i} playlist={p} />)}
        </div>
      </div>
    </section>
  );
}
