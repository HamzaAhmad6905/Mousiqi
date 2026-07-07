import { useUser } from "../context/UserContext";
import { usePlayer } from "../context/PlayerContext";
import { SONGS } from "../data/songs";

const LEVEL_NAMES = ["", "Listener", "Music Fan", "Audiophile", "Enthusiast", "Aficionado", "Devotee", "Virtuoso", "Maestro", "Legend", "Icon"];
const XP_PER_LEVEL = [0, 0, 100, 300, 600, 1000, 1500, 2500, 4000, 6000, 9000];

function xpForNextLevel(level: number): number {
  return XP_PER_LEVEL[Math.min(level + 1, 10)] ?? 9999;
}

function xpForCurrentLevel(level: number): number {
  return XP_PER_LEVEL[Math.min(level, 10)];
}

export default function ProfilePage() {
  const { user, isLoggedIn, level, xp, streak, badges, songsPlayed, playlists, history } = useUser();
  const { likedSongs } = usePlayer();

  const levelName = LEVEL_NAMES[level] ?? "Legend";
  const xpForNext = xpForNextLevel(level);
  const xpForCurrent = xpForCurrentLevel(level);
  const xpProgress = xpForNext > xpForCurrent ? (xp - xpForCurrent) / (xpForNext - xpForCurrent) : 1;

  // Genre analysis from history
  const genreCounts: Record<string, number> = {};
  history.forEach(s => { genreCounts[s.genre] = (genreCounts[s.genre] ?? 0) + 1; });
  const topGenres = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxGenreCount = topGenres[0]?.[1] ?? 1;

  // Top artists from history
  const artistCounts: Record<string, number> = {};
  history.forEach(s => { artistCounts[s.artist] = (artistCounts[s.artist] ?? 0) + 1; });
  const topArtists = Object.entries(artistCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // Music personality based on top genres
  function getPersonality(): { type: string; desc: string; emoji: string } {
    if (topGenres.length === 0) return { type: "Explorer", desc: "You're just getting started. Play some music to discover your vibe!", emoji: "🔭" };
    const top = topGenres[0][0];
    const map: Record<string, { type: string; desc: string; emoji: string }> = {
      "Classical": { type: "The Connoisseur", desc: "You appreciate the finer things in music — timeless, elegant, and deeply emotional.", emoji: "🎼" },
      "Jazz": { type: "The Sophisticate", desc: "Complex harmonies and improvisation speak to your soul. You see music as art.", emoji: "🎷" },
      "Hip-Hop": { type: "The Trendsetter", desc: "You move with culture. Sharp ears, sharp style — always ahead of the curve.", emoji: "🎤" },
      "Electronic": { type: "The Future Sound", desc: "You live at the cutting edge. Synthesizers, beats, and digital landscapes are your home.", emoji: "⚡" },
      "Rock": { type: "The Rebel", desc: "Raw energy, loud guitars, and real emotion. You live life at full volume.", emoji: "🎸" },
      "Pop": { type: "The Pop Enthusiast", desc: "You love a great hook and don't apologize for it. Life is meant to be celebrated.", emoji: "🌟" },
      "R&B": { type: "The Soulful One", desc: "Groove, emotion, and authenticity. Music is personal to you.", emoji: "❤️" },
      "Indie": { type: "The Authentic", desc: "You seek the original, the unfiltered. Mainstream doesn't define you.", emoji: "🌿" },
      "Latin": { type: "The Rhythm King/Queen", desc: "Life is a dance floor and you're always moving. Pure rhythmic energy.", emoji: "💃" },
      "K-Pop": { type: "The Devoted Fan", desc: "Perfectly produced, endlessly addictive. You appreciate the craft.", emoji: "⭐" },
      "Country": { type: "The Storyteller", desc: "Music tells stories and you're here for every lyric. Genuine and heartfelt.", emoji: "🤠" },
      "Afrobeats": { type: "The Global Citizen", desc: "You transcend borders and genres. Music from everywhere speaks to you.", emoji: "🌍" },
    };
    return map[top] ?? { type: "Explorer", desc: "Your taste is eclectic and hard to pin down — and that's a flex.", emoji: "🔭" };
  }

  const personality = getPersonality();
  const earnedBadges = badges.filter(b => b.earned);
  const unearnedBadges = badges.filter(b => !b.earned);

  return (
    <div style={{ maxWidth: "960px", margin: "0 auto", padding: "40px clamp(20px, 4vw, 48px) 100px" }}>
      {/* Profile header */}
      <div style={{
        display: "flex", alignItems: "center", gap: "24px", marginBottom: "40px",
        background: "linear-gradient(135deg, rgba(168,85,247,0.12), rgba(236,72,153,0.06))",
        border: "1px solid rgba(168,85,247,0.2)", borderRadius: "24px", padding: "28px",
      }}>
        <div style={{
          width: "80px", height: "80px", borderRadius: "50%", flexShrink: 0,
          background: user ? `linear-gradient(135deg, ${user.avatarColor}, ${user.avatarColor}88)` : "linear-gradient(135deg, #a855f7, #ec4899)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "28px", fontWeight: "900", color: "#fff",
          boxShadow: `0 0 0 3px rgba(168,85,247,0.3)`,
        }}>
          {isLoggedIn && user ? user.initials : "👤"}
        </div>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: "1.8rem", fontWeight: "900", marginBottom: "4px", letterSpacing: "-0.5px" }}>
            {isLoggedIn && user ? user.name : "Your Profile"}
          </h1>
          <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)", marginBottom: "12px" }}>
            {isLoggedIn && user ? user.email : "Sign in to save your stats"}
          </p>
          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
            {[
              { label: "Songs Played", value: songsPlayed },
              { label: "Liked Songs", value: likedSongs.size },
              { label: "Playlists", value: playlists.length },
              { label: "Streak", value: `${streak}d 🔥` },
            ].map(stat => (
              <div key={stat.label}>
                <div style={{ fontSize: "1.1rem", fontWeight: "800", color: "#a855f7" }}>{stat.value}</div>
                <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div style={{ fontSize: "2rem", fontWeight: "900", color: "#a855f7" }}>Lv.{level}</div>
          <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)", marginBottom: "8px" }}>{levelName}</div>
          <div style={{ width: "120px", height: "6px", background: "rgba(255,255,255,0.1)", borderRadius: "99px", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${Math.round(xpProgress * 100)}%`, background: "linear-gradient(90deg, #a855f7, #ec4899)", borderRadius: "99px", transition: "width 0.5s ease" }} />
          </div>
          <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", marginTop: "4px" }}>{xp} / {xpForNext} XP</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }} className="profile-grid">
        {/* Music Personality */}
        <div style={{ background: "rgba(22,22,31,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "20px", padding: "24px" }}>
          <h3 style={{ fontSize: "14px", fontWeight: "800", letterSpacing: "0.5px", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", marginBottom: "16px" }}>
            🧬 Music Personality
          </h3>
          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "14px" }}>
            <div style={{ fontSize: "2.8rem" }}>{personality.emoji}</div>
            <div>
              <div style={{ fontSize: "1.1rem", fontWeight: "800", marginBottom: "4px" }}>{personality.type}</div>
              <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)", lineHeight: "1.5" }}>{personality.desc}</div>
            </div>
          </div>
        </div>

        {/* Listening Streak */}
        <div style={{ background: "rgba(22,22,31,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "20px", padding: "24px" }}>
          <h3 style={{ fontSize: "14px", fontWeight: "800", letterSpacing: "0.5px", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", marginBottom: "16px" }}>
            🔥 Listening Streak
          </h3>
          <div style={{ fontSize: "4rem", fontWeight: "900", background: "linear-gradient(135deg, #f97316, #f59e0b)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", marginBottom: "8px" }}>
            {streak}
          </div>
          <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", marginBottom: "16px" }}>
            {streak === 1 ? "day in a row" : "days in a row"} 🎵
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} style={{
                width: "28px", height: "28px", borderRadius: "6px",
                background: i < streak ? "linear-gradient(135deg, #f97316, #f59e0b)" : "rgba(255,255,255,0.08)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "12px",
              }}>{i < streak ? "🔥" : ""}</div>
            ))}
          </div>
        </div>

        {/* Music DNA */}
        <div style={{ background: "rgba(22,22,31,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "20px", padding: "24px" }}>
          <h3 style={{ fontSize: "14px", fontWeight: "800", letterSpacing: "0.5px", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", marginBottom: "16px" }}>
            🎵 Music DNA
          </h3>
          {topGenres.length === 0 ? (
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)" }}>Play music to build your DNA chart</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {topGenres.map(([genre, count]) => (
                <div key={genre}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <span style={{ fontSize: "12px", fontWeight: "600" }}>{genre}</span>
                    <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>{count} plays</span>
                  </div>
                  <div style={{ height: "6px", background: "rgba(255,255,255,0.08)", borderRadius: "99px", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(count / maxGenreCount) * 100}%`, background: "linear-gradient(90deg, #a855f7, #ec4899)", borderRadius: "99px", transition: "width 0.5s ease" }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Artists */}
        <div style={{ background: "rgba(22,22,31,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "20px", padding: "24px" }}>
          <h3 style={{ fontSize: "14px", fontWeight: "800", letterSpacing: "0.5px", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", marginBottom: "16px" }}>
            🎤 Top Artists
          </h3>
          {topArtists.length === 0 ? (
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)" }}>Play music to see your top artists</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {topArtists.map(([artist, count], i) => (
                <div key={artist} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span style={{ fontSize: "13px", fontWeight: "800", color: i === 0 ? "#f59e0b" : "rgba(255,255,255,0.3)", minWidth: "18px" }}>#{i + 1}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "13px", fontWeight: "600" }}>{artist}</div>
                    <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)" }}>{count} plays</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Badges */}
      <div style={{ marginTop: "24px", background: "rgba(22,22,31,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "20px", padding: "24px" }}>
        <h3 style={{ fontSize: "14px", fontWeight: "800", letterSpacing: "0.5px", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", marginBottom: "20px" }}>
          🏆 Achievements ({earnedBadges.length}/{badges.length})
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: "12px" }}>
          {[...earnedBadges, ...unearnedBadges].map(badge => (
            <div key={badge.id} style={{
              background: badge.earned ? "rgba(168,85,247,0.12)" : "rgba(255,255,255,0.04)",
              border: `1px solid ${badge.earned ? "rgba(168,85,247,0.3)" : "rgba(255,255,255,0.06)"}`,
              borderRadius: "12px", padding: "14px", textAlign: "center",
              opacity: badge.earned ? 1 : 0.45, transition: "all 0.2s",
            }}>
              <div style={{ fontSize: "1.8rem", marginBottom: "6px", filter: badge.earned ? "none" : "grayscale(1)" }}>{badge.icon}</div>
              <div style={{ fontSize: "11px", fontWeight: "700", marginBottom: "3px" }}>{badge.name}</div>
              <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", lineHeight: "1.3" }}>{badge.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) { .profile-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}
