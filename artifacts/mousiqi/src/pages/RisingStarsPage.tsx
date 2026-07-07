import { useState } from "react";
import { RISING_STAR_SONGS } from "../data/songs";
import type { Song } from "../data/songs";
import { usePlayer } from "../context/PlayerContext";
import { useUser } from "../context/UserContext";

const RISING_ARTISTS = [
  { name: "Tyla", genre: "Afrobeats", from: "South Africa", emoji: "🌟", color: "#10b981", bio: "Grammy-winning Afrobeats sensation whose viral hit 'Water' took the world by storm." },
  { name: "Noah Kahan", genre: "Indie Folk", from: "Vermont, USA", emoji: "🍂", color: "#f97316", bio: "Vermont folk poet whose raw, emotional storytelling has resonated with millions globally." },
  { name: "Stephen Sanchez", genre: "Pop", from: "California, USA", emoji: "🎸", color: "#f59e0b", bio: "Vintage-inspired pop vocalist blending classic sounds with modern songwriting." },
  { name: "Conan Gray", genre: "Pop", from: "Texas, USA", emoji: "💜", color: "#6366f1", bio: "Indie-pop storyteller known for his deeply personal and relatable lyrics." },
  { name: "Lizzy McAlpine", genre: "Indie Pop", from: "Pennsylvania, USA", emoji: "🌸", color: "#a855f7", bio: "Dreamy indie-pop artist crafting introspective songs with cinematic production." },
  { name: "Victoria Monét", genre: "R&B", from: "California, USA", emoji: "👑", color: "#d946ef", bio: "R&B powerhouse who stepped into the spotlight with her critically acclaimed debut." },
  { name: "PinkPantheress", genre: "Pop", from: "England, UK", emoji: "🎀", color: "#ec4899", bio: "UK breakout artist blending Y2K nostalgia with hypnotic modern production." },
  { name: "Muni Long", genre: "R&B", from: "Florida, USA", emoji: "🌙", color: "#8b5cf6", bio: "Soulful R&B singer-songwriter whose heartfelt ballads have won millions of fans." },
  { name: "Tate McRae", genre: "Pop", from: "Canada", emoji: "✨", color: "#f59e0b", bio: "Canadian pop sensation delivering catchy anthems with emotional depth." },
  { name: "Ricky Montgomery", genre: "Indie", from: "Missouri, USA", emoji: "🎵", color: "#3b82f6", bio: "Indie singer-songwriter whose songs found a second life through viral social moments." },
  { name: "Omar Apollo", genre: "R&B", from: "Indiana, USA", emoji: "🔥", color: "#10b981", bio: "Multifaceted artist blending R&B, funk, and indie into a uniquely captivating sound." },
  { name: "GloRilla", genre: "Hip-Hop", from: "Tennessee, USA", emoji: "💪", color: "#ef4444", bio: "Memphis-bred rapper who burst onto the scene with anthemic energy and raw charisma." },
  { name: "Coi Leray", genre: "Hip-Hop", from: "New Jersey, USA", emoji: "💎", color: "#a855f7", bio: "Boundary-pushing rapper fusing hip-hop with pop and jersey club influences." },
  { name: "Peso Pluma", genre: "Latin", from: "Mexico", emoji: "🌶️", color: "#ec4899", bio: "Mexican corridos tumbados star redefining Latin music for a new generation." },
  { name: "Ice Spice", genre: "Hip-Hop", from: "New York, USA", emoji: "🧊", color: "#f97316", bio: "Bronx-born 'munchkin' of drill rap whose laid-back style took the internet by storm." },
  { name: "Gracie Abrams", genre: "Pop", from: "California, USA", emoji: "🫶", color: "#8b5cf6", bio: "Intimate and vulnerable pop songwriter capturing the complexities of young adulthood." },
  { name: "Doechii", genre: "Hip-Hop", from: "Florida, USA", emoji: "🐊", color: "#d946ef", bio: "Experimental rapper and performer whose bold artistry defies genre conventions." },
  { name: "Madison Beer", genre: "Pop", from: "New York, USA", emoji: "🌹", color: "#ec4899", bio: "Pop artist whose honest songwriting and powerful vocals have earned her a devoted fanbase." },
];

type FilterMode = "all" | string;

export default function RisingStarsPage() {
  const [filter, setFilter] = useState<FilterMode>("all");
  const [hoveredArtist, setHoveredArtist] = useState<string | null>(null);
  const { play, currentSong, isPlaying, toggle } = usePlayer();
  const { addToPlaylist, createPlaylist } = useUser();

  const filteredSongs = filter === "all"
    ? RISING_STAR_SONGS
    : RISING_STAR_SONGS.filter(s => s.artist.toLowerCase().includes(filter.toLowerCase()));

  const genres = Array.from(new Set(RISING_STAR_SONGS.map(s => s.genre)));

  const handlePlayArtist = (artistName: string) => {
    const artistSongs = RISING_STAR_SONGS.filter(s => s.artist.toLowerCase().includes(artistName.toLowerCase()));
    if (artistSongs.length > 0) play(artistSongs[0], artistSongs.slice(1));
  };

  const handleSaveArtistPlaylist = (artistName: string) => {
    const artistSongs = RISING_STAR_SONGS.filter(s => s.artist.toLowerCase().includes(artistName.toLowerCase()));
    if (artistSongs.length > 0) {
      const pl = createPlaylist(`${artistName} — Rising Star`, `Best of ${artistName}`);
      artistSongs.forEach(s => addToPlaylist(pl.id, s));
    }
  };

  return (
    <div style={{ minHeight: "100%", background: "linear-gradient(180deg, #0d0814 0%, #0a0a0f 60%)" }}>
      {/* Hero Banner */}
      <div style={{
        position: "relative", overflow: "hidden",
        background: "linear-gradient(135deg, #1a0533 0%, #0f1a2e 50%, #0a0a0f 100%)",
        padding: "clamp(40px, 6vw, 80px) clamp(20px, 5vw, 60px) 60px",
      }}>
        <div style={{ position: "absolute", top: "-20%", right: "-5%", width: "clamp(200px, 40vw, 500px)", height: "clamp(200px, 40vw, 500px)", background: "radial-gradient(circle, rgba(168,85,247,0.25) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "-10%", left: "10%", width: "clamp(150px, 30vw, 350px)", height: "clamp(150px, 30vw, 350px)", background: "radial-gradient(circle, rgba(236,72,153,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "relative", zIndex: 1, maxWidth: "800px" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(168,85,247,0.15)", border: "1px solid rgba(168,85,247,0.35)", borderRadius: "99px", padding: "6px 16px", marginBottom: "20px" }}>
            <span style={{ fontSize: "16px" }}>⭐</span>
            <span style={{ fontSize: "12px", fontWeight: "700", color: "#c084fc", letterSpacing: "1px" }}>RISING STARS</span>
          </div>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: "900", letterSpacing: "-1.5px", lineHeight: "1.1", marginBottom: "16px" }}>
            New Talent,{" "}
            <span style={{ background: "linear-gradient(135deg, #a855f7, #ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              Big Sound
            </span>
          </h1>
          <p style={{ fontSize: "clamp(14px, 2vw, 16px)", color: "rgba(255,255,255,0.6)", lineHeight: "1.7", maxWidth: "560px", marginBottom: "28px" }}>
            Discover the next generation of music. These rising talents are redefining what it means to make music — before the world catches up.
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <button onClick={() => play(RISING_STAR_SONGS[0], RISING_STAR_SONGS.slice(1))} style={{
              background: "linear-gradient(135deg, #a855f7, #ec4899)",
              color: "#fff", border: "none", borderRadius: "99px",
              padding: "12px 28px", fontSize: "14px", fontWeight: "700",
              cursor: "pointer", fontFamily: "inherit",
              display: "flex", alignItems: "center", gap: "8px",
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              Play All Rising Stars
            </button>
            <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)", fontWeight: "600" }}>
              {RISING_STAR_SONGS.length} tracks · {RISING_ARTISTS.length} emerging artists
            </div>
          </div>

          {/* Contact box */}
          <div style={{
            marginTop: "32px", padding: "16px 20px",
            background: "rgba(168,85,247,0.08)", border: "1px solid rgba(168,85,247,0.2)",
            borderRadius: "12px", maxWidth: "520px",
          }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
              <span style={{ fontSize: "20px", flexShrink: 0 }}>🎤</span>
              <div>
                <p style={{ fontSize: "13px", fontWeight: "700", color: "#c084fc", marginBottom: "4px" }}>Are you a rising artist?</p>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.55)", lineHeight: "1.6" }}>
                  Want your song featured in Rising Stars? Send us your music and artist info at{" "}
                  <a href="mailto:mousiqi.stream@gmail.com" style={{ color: "#a855f7", fontWeight: "700", textDecoration: "none" }}>
                    mousiqi.stream@gmail.com
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: "0 clamp(20px, 5vw, 60px) 80px" }}>
        {/* Artist Cards Grid */}
        <div style={{ paddingTop: "48px", marginBottom: "48px" }}>
          <h2 style={{ fontSize: "clamp(1.3rem, 3vw, 1.8rem)", fontWeight: "800", letterSpacing: "-0.5px", marginBottom: "24px" }}>
            Featured Rising Artists
          </h2>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))",
            gap: "16px",
          }}>
            {RISING_ARTISTS.map(artist => {
              const songs = RISING_STAR_SONGS.filter(s => s.artist.toLowerCase().includes(artist.name.toLowerCase()));
              const isHovered = hoveredArtist === artist.name;
              return (
                <div key={artist.name}
                  style={{
                    background: isHovered ? "rgba(22,22,31,0.95)" : "rgba(22,22,31,0.7)",
                    border: `1px solid ${isHovered ? `${artist.color}50` : "rgba(255,255,255,0.07)"}`,
                    borderRadius: "16px", padding: "20px",
                    cursor: "pointer", transition: "all 0.2s ease",
                    transform: isHovered ? "translateY(-4px)" : "none",
                    boxShadow: isHovered ? `0 12px 40px ${artist.color}20` : "none",
                  }}
                  onMouseEnter={() => setHoveredArtist(artist.name)}
                  onMouseLeave={() => setHoveredArtist(null)}>
                  <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "12px" }}>
                    <div style={{
                      width: "52px", height: "52px", borderRadius: "50%", flexShrink: 0,
                      background: `linear-gradient(135deg, ${artist.color}, ${artist.color}66)`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "22px",
                    }}>{artist.emoji}</div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "15px", fontWeight: "700", marginBottom: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{artist.name}</div>
                      <div style={{ fontSize: "11px", color: artist.color, fontWeight: "600" }}>{artist.genre}</div>
                      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>{artist.from}</div>
                    </div>
                  </div>
                  <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", lineHeight: "1.6", marginBottom: "14px" }}>{artist.bio}</p>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button onClick={() => handlePlayArtist(artist.name)} style={{
                      flex: 1, padding: "8px", borderRadius: "8px",
                      background: `${artist.color}20`, border: `1px solid ${artist.color}40`,
                      color: artist.color, fontSize: "12px", fontWeight: "700",
                      cursor: "pointer", fontFamily: "inherit",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                    }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                      Play
                    </button>
                    <button onClick={() => handleSaveArtistPlaylist(artist.name)} style={{
                      padding: "8px 12px", borderRadius: "8px",
                      background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                      color: "rgba(255,255,255,0.6)", fontSize: "12px",
                      cursor: "pointer", fontFamily: "inherit",
                    }}>
                      + Save
                    </button>
                    {songs.length > 0 && (
                      <span style={{ padding: "8px 10px", fontSize: "11px", color: "rgba(255,255,255,0.3)", display: "flex", alignItems: "center" }}>
                        {songs.length} track{songs.length !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Genre Filter */}
        <div style={{ marginBottom: "24px" }}>
          <h2 style={{ fontSize: "clamp(1.3rem, 3vw, 1.8rem)", fontWeight: "800", letterSpacing: "-0.5px", marginBottom: "16px" }}>
            All Rising Star Tracks
          </h2>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {["all", ...genres].map(g => (
              <button key={g} onClick={() => setFilter(g)} style={{
                padding: "7px 16px", borderRadius: "99px", fontSize: "13px", fontWeight: "600",
                background: filter === g ? "linear-gradient(135deg, #a855f7, #ec4899)" : "rgba(255,255,255,0.06)",
                border: filter === g ? "none" : "1px solid rgba(255,255,255,0.1)",
                color: filter === g ? "#fff" : "rgba(255,255,255,0.65)",
                cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
              }}>
                {g === "all" ? "All Genres" : g}
              </button>
            ))}
          </div>
        </div>

        {/* Song List */}
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {filteredSongs.map((song: Song, i: number) => {
            const active = currentSong?.id === song.id;
            return (
              <div key={song.externalId ?? song.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "28px 1fr auto",
                  gap: "12px", padding: "10px 14px", borderRadius: "12px",
                  background: active ? "rgba(168,85,247,0.12)" : "transparent",
                  cursor: "pointer", transition: "background 0.15s", alignItems: "center",
                }}
                onClick={() => active ? toggle() : play(song, filteredSongs.filter((_, j) => j !== i))}
                onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)"; }}
                onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                <span style={{ fontSize: "12px", color: active ? "#a855f7" : "rgba(255,255,255,0.3)", textAlign: "center" }}>
                  {active && isPlaying
                    ? <svg width="12" height="12" viewBox="0 0 24 24" fill="#a855f7"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                    : i + 1}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                  <div style={{
                    width: "42px", height: "42px", borderRadius: "10px", flexShrink: 0,
                    background: `linear-gradient(135deg, ${song.color}, ${song.color}55)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    position: "relative",
                  }}>
                    <span style={{ fontSize: "8px", position: "absolute", top: "4px", right: "4px", background: "linear-gradient(135deg, #a855f7, #ec4899)", borderRadius: "3px", padding: "1px 3px", color: "#fff", fontWeight: "800", letterSpacing: "0.3px" }}>NEW</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="rgba(255,255,255,0.8)"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "14px", fontWeight: "600", color: active ? "#a855f7" : "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.title}</div>
                    <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.artist} · {song.genre}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "16px", flexShrink: 0 }}>
                  <span style={{ fontSize: "11px", color: "rgba(168,85,247,0.8)", fontWeight: "600", background: "rgba(168,85,247,0.1)", padding: "3px 8px", borderRadius: "99px" }}>{song.plays}</span>
                  <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>{song.duration}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
