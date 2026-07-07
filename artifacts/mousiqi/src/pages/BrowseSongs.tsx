import { useState } from "react";
import { SONGS, GENRES, LANGUAGES, getSongLanguage } from "../data/songs";
import type { Song } from "../data/songs";
import { usePlayer } from "../context/PlayerContext";
import { downloadSong } from "../audio/downloadSong";
import { useArtwork } from "../hooks/useArtwork";

const LANGUAGE_COLORS: Record<string, string> = {
  Spanish: "#f97316", Korean: "#a855f7", French: "#3b82f6",
  Portuguese: "#10b981", Hindi: "#ec4899", Japanese: "#ef4444", Arabic: "#f59e0b",
};

function SongRow({ song, index, onPlay, isActive, isPlaying }: {
  song: Song; index: number; onPlay: () => void; isActive: boolean; isPlaying: boolean;
}) {
  const { toggleLike, isLiked } = usePlayer();
  const [downloading, setDownloading] = useState(false);
  const artworkUrl = useArtwork(song.artist, song.title, song.imageUrl);
  const [imgErr, setImgErr] = useState(false);
  const lang = getSongLanguage(song);
  const isNonEnglish = lang !== "English";

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadSong(song.genre, song.id, song.title, song.artist, 30);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "40px 1fr auto auto auto auto",
      alignItems: "center",
      gap: "12px",
      padding: "10px 14px",
      borderRadius: "10px",
      background: isActive ? "rgba(168,85,247,0.08)" : "transparent",
      cursor: "pointer",
      transition: "background 0.15s",
    }}
    onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; }}
    onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
    onClick={onPlay}>
      {/* Index / playing indicator */}
      <div style={{ textAlign: "center" }}>
        {isActive && isPlaying ? (
          <div style={{ display: "flex", gap: "2px", alignItems: "flex-end", height: "16px", justifyContent: "center" }}>
            {[1,2,3].map(i => (
              <div key={i} style={{
                width: "3px", background: "#a855f7", borderRadius: "2px",
                animation: `soundwave ${0.5 + i * 0.1}s ease-in-out infinite alternate`,
                height: "100%",
              }} />
            ))}
          </div>
        ) : (
          <span style={{ fontSize: "13px", color: isActive ? "#a855f7" : "rgba(255,255,255,0.3)" }}>
            {index + 1}
          </span>
        )}
      </div>

      {/* Song info */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
        <div style={{
          width: "42px", height: "42px", borderRadius: "8px",
          background: `linear-gradient(135deg, ${song.color}, ${song.color}55)`,
          flexShrink: 0, overflow: "hidden",
          position: "relative",
        }}>
          {artworkUrl && !imgErr ? (
            <img src={artworkUrl} alt={song.title} onError={() => setImgErr(true)}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          ) : (
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="rgba(255,255,255,0.85)">
                <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
              </svg>
            </div>
          )}
          {song.streamable === false && (
            <span style={{
              position: "absolute", bottom: "-3px", right: "-3px",
              background: "rgba(30,30,30,0.9)",
              color: "rgba(255,255,255,0.45)",
              fontSize: "7px", fontWeight: "800", letterSpacing: "0.3px",
              padding: "1px 3px", borderRadius: "3px",
              lineHeight: "1.4",
            }}>PRV</span>
          )}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{
            fontSize: "14px", fontWeight: "600",
            color: isActive ? "#a855f7" : "#fff",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>{song.title}</div>
          <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {song.artist}
          </div>
        </div>
      </div>

      {/* Genre + Language badges */}
      <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "flex-end" }}>
        <span style={{
          fontSize: "11px", padding: "3px 10px", borderRadius: "99px",
          background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.4)", whiteSpace: "nowrap",
        }}>{song.genre}</span>
        {isNonEnglish && (
          <span style={{
            fontSize: "10px", padding: "2px 8px", borderRadius: "99px", whiteSpace: "nowrap",
            background: `${LANGUAGE_COLORS[lang] ?? "#6366f1"}22`,
            color: LANGUAGE_COLORS[lang] ?? "#6366f1",
            fontWeight: "700", letterSpacing: "0.3px",
          }}>{lang}</span>
        )}
      </div>

      {/* Like */}
      <button onClick={e => { e.stopPropagation(); toggleLike(song.id); }} style={{
        background: "none", border: "none", cursor: "pointer",
        color: isLiked(song.id) ? "#a855f7" : "rgba(255,255,255,0.25)",
        padding: "4px", transition: "color 0.2s",
      }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill={isLiked(song.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
      </button>

      {/* Download */}
      <button onClick={handleDownload} title={downloading ? "Rendering audio…" : "Download 30s preview"} style={{
        background: "none", border: "none", cursor: downloading ? "wait" : "pointer",
        color: downloading ? "#a855f7" : "rgba(255,255,255,0.25)",
        padding: "4px", transition: "color 0.2s",
      }}
      onMouseEnter={e => { if (!downloading) (e.currentTarget as HTMLElement).style.color = "#a855f7"; }}
      onMouseLeave={e => { if (!downloading) (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.25)"; }}>
        {downloading
          ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "spin 1s linear infinite" }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
          : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        }
      </button>

      {/* Duration */}
      <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", minWidth: "36px", textAlign: "right" }}>{song.duration}</span>
    </div>
  );
}

export default function BrowseSongs({ onBack }: { onBack: () => void }) {
  const [activeGenre, setActiveGenre] = useState("All");
  const [activeLanguage, setActiveLanguage] = useState("All");
  const [sortBy, setSortBy] = useState<"default" | "title" | "artist" | "plays">("default");
  const { play, currentSong, isPlaying } = usePlayer();

  const filteredSongs = (() => {
    let list = SONGS;
    if (activeGenre !== "All") list = list.filter(s => s.genre === activeGenre);
    if (activeLanguage !== "All") list = list.filter(s => getSongLanguage(s) === activeLanguage);
    if (sortBy === "title") list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    else if (sortBy === "artist") list = [...list].sort((a, b) => a.artist.localeCompare(b.artist));
    else if (sortBy === "plays") list = [...list].sort((a, b) => parseFloat(b.plays) - parseFloat(a.plays));
    return list;
  })();

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(180deg, #0d0814 0%, #0a0a0f 100%)",
      paddingTop: "72px",
      paddingBottom: "120px",
    }}>
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px clamp(16px, 4vw, 48px)" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "32px", flexWrap: "wrap" }}>
          <button onClick={onBack} style={{
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "99px",
            padding: "8px 18px",
            color: "#fff", cursor: "pointer", fontFamily: "inherit",
            fontSize: "13px", fontWeight: "600",
            display: "flex", alignItems: "center", gap: "6px",
            transition: "background 0.2s",
          }}
          onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
          onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.08)")}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
            Back
          </button>
          <div>
            <h1 style={{ fontSize: "clamp(1.5rem, 4vw, 2.5rem)", fontWeight: "900", letterSpacing: "-0.5px" }}>
              All Songs
            </h1>
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)", marginTop: "4px" }}>
              {SONGS.length} songs · Stream any track instantly
            </p>
          </div>
          <button onClick={() => play(filteredSongs[Math.floor(Math.random() * filteredSongs.length)], filteredSongs)} style={{
            marginLeft: "auto",
            background: "linear-gradient(135deg, #a855f7, #ec4899)",
            border: "none", borderRadius: "99px",
            padding: "12px 28px", color: "#fff", cursor: "pointer",
            fontFamily: "inherit", fontSize: "14px", fontWeight: "700",
            display: "flex", alignItems: "center", gap: "8px",
            transition: "transform 0.2s, box-shadow 0.2s",
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "scale(1.04)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 6px 24px rgba(168,85,247,0.4)"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = "scale(1)"; (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/></svg>
            Shuffle Play
          </button>
        </div>

        {/* Genre filter */}
        <div style={{ marginBottom: "6px" }}>
          <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "8px", paddingLeft: "2px" }}>Genre</div>
          <div style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "8px", scrollbarWidth: "none", alignItems: "center" }}>
            {GENRES.map(g => (
              <button key={g} onClick={() => setActiveGenre(g)} style={{
                flexShrink: 0,
                padding: "7px 16px", borderRadius: "99px",
                background: activeGenre === g ? "linear-gradient(135deg, #a855f7, #ec4899)" : "rgba(255,255,255,0.07)",
                border: activeGenre === g ? "none" : "1px solid rgba(255,255,255,0.1)",
                color: activeGenre === g ? "#fff" : "rgba(255,255,255,0.6)",
                fontSize: "13px", fontWeight: "600", cursor: "pointer",
                transition: "all 0.2s", fontFamily: "inherit",
              }}>
                {g} {g !== "All" && <span style={{ fontSize: "11px", opacity: 0.6 }}>({SONGS.filter(s => s.genre === g).length})</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Language filter */}
        <div style={{ marginBottom: "20px" }}>
          <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "8px", paddingLeft: "2px" }}>Language</div>
          <div style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "8px", scrollbarWidth: "none", alignItems: "center" }}>
            {LANGUAGES.map(lang => {
              const active = activeLanguage === lang;
              const color = LANGUAGE_COLORS[lang];
              const count = lang === "All" ? SONGS.length : SONGS.filter(s => getSongLanguage(s) === lang).length;
              return (
                <button key={lang} onClick={() => setActiveLanguage(lang)} style={{
                  flexShrink: 0,
                  padding: "6px 15px", borderRadius: "99px",
                  background: active
                    ? (color ? `linear-gradient(135deg, ${color}, ${color}cc)` : "linear-gradient(135deg, #6366f1, #a855f7)")
                    : "rgba(255,255,255,0.05)",
                  border: active ? "none" : `1px solid ${color ? color + "40" : "rgba(255,255,255,0.1)"}`,
                  color: active ? "#fff" : (color ?? "rgba(255,255,255,0.6)"),
                  fontSize: "12px", fontWeight: "600", cursor: "pointer",
                  transition: "all 0.2s", fontFamily: "inherit",
                  display: "flex", alignItems: "center", gap: "5px",
                }}>
                  {lang !== "All" && <span style={{ fontSize: "13px" }}>
                    {{ Spanish: "🇪🇸", Korean: "🇰🇷", French: "🇫🇷", Portuguese: "🇧🇷", Hindi: "🇮🇳", Japanese: "🇯🇵", Arabic: "🇸🇦" }[lang] ?? "🌐"}
                  </span>}
                  {lang}
                  <span style={{ fontSize: "10px", opacity: 0.6 }}>({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sort bar */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          marginBottom: "12px",
          padding: "0 14px",
        }}>
          <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", marginRight: "4px" }}>Sort by:</span>
          {(["default", "title", "artist", "plays"] as const).map(s => (
            <button key={s} onClick={() => setSortBy(s)} style={{
              background: sortBy === s ? "rgba(168,85,247,0.2)" : "transparent",
              border: sortBy === s ? "1px solid rgba(168,85,247,0.4)" : "1px solid rgba(255,255,255,0.06)",
              borderRadius: "99px",
              padding: "4px 12px",
              color: sortBy === s ? "#a855f7" : "rgba(255,255,255,0.4)",
              fontSize: "12px", cursor: "pointer", fontFamily: "inherit",
              transition: "all 0.15s", textTransform: "capitalize",
            }}>{s === "default" ? "Popular" : s}</button>
          ))}
          <span style={{ marginLeft: "auto", fontSize: "12px", color: "rgba(255,255,255,0.3)" }}>
            {filteredSongs.length} tracks
          </span>
        </div>

        {/* Table header */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "40px 1fr auto auto auto auto",
          gap: "12px",
          padding: "8px 14px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          marginBottom: "4px",
        }}>
          {["#", "Title", "Genre / Lang", "", "", "Time"].map((h, i) => (
            <div key={i} style={{
              fontSize: "11px",
              fontWeight: "700",
              letterSpacing: "1px",
              color: "rgba(255,255,255,0.3)",
              textAlign: i === 0 ? "center" : i >= 3 ? "right" : "left",
              textTransform: "uppercase",
            }}>{h}</div>
          ))}
        </div>

        {/* Songs */}
        {filteredSongs.map((song, i) => (
          <SongRow
            key={song.externalId ?? song.id}
            song={song}
            index={i}
            onPlay={() => {
                // Fix 1 — verify unique song per card
                console.log("Playing:", song.id, song.title, "| externalId:", song.externalId ?? "static");
                play(song, filteredSongs.filter((_, j) => j !== i));
              }}
            isActive={currentSong?.id === song.id}
            isPlaying={isPlaying}
          />
        ))}
      </div>

      <style>{`
        @keyframes soundwave {
          0%, 100% { transform: scaleY(0.3); }
          50% { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
}
