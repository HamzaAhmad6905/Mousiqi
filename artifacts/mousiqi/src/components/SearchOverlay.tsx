import { useState, useEffect, useRef, useCallback } from "react";
import { SONGS, GENRES, searchSongs } from "../data/songs";
import type { Song } from "../data/songs";
import { usePlayer } from "../context/PlayerContext";
import { searchMusic } from "../services/musicService";

interface Props {
  onClose: () => void;
}

function SongRow({ song, onPlay, isPlaying, isActive }: { song: Song; onPlay: () => void; isPlaying: boolean; isActive: boolean }) {
  const { toggleLike, isLiked } = usePlayer();
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: "14px",
      padding: "10px 14px",
      borderRadius: "10px",
      background: isActive ? "rgba(168,85,247,0.1)" : "transparent",
      cursor: "pointer",
      transition: "background 0.15s",
    }}
    onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; }}
    onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
    onClick={onPlay}>
      <div style={{
        width: "40px", height: "40px", borderRadius: "8px",
        background: song.imageUrl
          ? "transparent"
          : `linear-gradient(135deg, ${song.color}, ${song.color}55)`,
        flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
        overflow: "hidden",
        position: "relative",
      }}>
        {song.imageUrl && (
          <img src={song.imageUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "8px" }} />
        )}
        {isActive && isPlaying ? (
          <div style={{
            position: "absolute", inset: 0, display: "flex", gap: "2px",
            alignItems: "flex-end", justifyContent: "center", height: "100%",
            background: "rgba(0,0,0,0.5)", borderRadius: "8px", padding: "8px 6px",
          }}>
            {[1,2,3].map(i => (
              <div key={i} style={{
                width: "3px", background: "#a855f7", borderRadius: "2px",
                animation: `soundwave ${0.5 + i * 0.1}s ease-in-out infinite alternate`,
                height: "100%",
              }} />
            ))}
          </div>
        ) : !song.imageUrl ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="rgba(255,255,255,0.8)">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
          </svg>
        ) : null}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: "14px", fontWeight: isActive ? "700" : "600", color: isActive ? "#a855f7" : "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {song.title}
        </div>
        <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {song.artist} · {song.album}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "3px" }}>
        <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", whiteSpace: "nowrap" }}>{song.genre}</span>
        {song.isApiResult && (
          <span style={{ fontSize: "9px", color: "#a855f7", background: "rgba(168,85,247,0.12)", padding: "1px 5px", borderRadius: "4px", fontWeight: "700" }}>
            LIVE
          </span>
        )}
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); toggleLike(song.id); }}
        style={{
          background: "none", border: "none", cursor: "pointer",
          color: isLiked(song.id) ? "#a855f7" : "rgba(255,255,255,0.25)",
          padding: "4px", transition: "color 0.2s",
        }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill={isLiked(song.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
      </button>
      <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", minWidth: "32px", textAlign: "right" }}>{song.duration}</span>
    </div>
  );
}

export default function SearchOverlay({ onClose }: Props) {
  const [query, setQuery] = useState("");
  const [activeGenre, setActiveGenre] = useState("All");
  const [results, setResults] = useState<Song[]>(SONGS.slice(0, 50));
  const [isLoadingAPI, setIsLoadingAPI] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { play, currentSong, isPlaying } = usePlayer();

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  const runSearch = useCallback(async (q: string, genre: string) => {
    if (!q.trim()) {
      const base = SONGS;
      const filtered = genre === "All" ? base : base.filter(s => s.genre === genre);
      setResults(filtered.slice(0, 80));
      return;
    }

    // Show local results immediately
    const localBase = searchSongs(q);
    const localFiltered = genre === "All" ? localBase : localBase.filter(s => s.genre === genre);
    setResults(localFiltered.slice(0, 40));

    // Fetch from API in background
    setIsLoadingAPI(true);
    const apiResults = await searchMusic(q, 30);
    setIsLoadingAPI(false);

    if (apiResults.length > 0) {
      const genreFiltered = genre === "All" ? apiResults : apiResults.filter(s => s.genre === genre);
      const localIds = new Set(localFiltered.map(s => s.title.toLowerCase() + s.artist.toLowerCase()));
      const uniqueAPI = genreFiltered.filter(s => !localIds.has(s.title.toLowerCase() + s.artist.toLowerCase()));
      setResults([...localFiltered.slice(0, 20), ...uniqueAPI].slice(0, 60));
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      runSearch(query, activeGenre);
    }, query ? 400 : 0);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, activeGenre, runSearch]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div style={{
      position: "fixed",
      inset: 0,
      zIndex: 1500,
      background: "rgba(0,0,0,0.85)",
      backdropFilter: "blur(12px)",
      display: "flex",
      flexDirection: "column",
    }}
    onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        width: "100%",
        maxWidth: "800px",
        margin: "0 auto",
        flex: 1,
        display: "flex",
        flexDirection: "column",
        padding: "20px 20px 100px",
      }}>
        {/* Search bar */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "14px",
          background: "rgba(255,255,255,0.06)",
          border: "1px solid rgba(168,85,247,0.4)",
          borderRadius: "14px",
          padding: "14px 20px",
          marginBottom: "20px",
        }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(168,85,247,0.8)" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search songs, artists, albums..."
            style={{
              flex: 1, background: "none", border: "none", outline: "none",
              color: "#fff", fontSize: "16px", fontFamily: "inherit",
              fontWeight: "500",
            }}
          />
          {isLoadingAPI && (
            <div style={{ width: "16px", height: "16px", borderRadius: "50%", border: "2px solid rgba(168,85,247,0.3)", borderTopColor: "#a855f7", animation: "spin 0.7s linear infinite" }} />
          )}
          {query && (
            <button onClick={() => setQuery("")} style={{
              background: "none", border: "none", cursor: "pointer",
              color: "rgba(255,255,255,0.5)", padding: "4px",
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
            </button>
          )}
          <button onClick={onClose} style={{
            background: "none", border: "none", cursor: "pointer",
            color: "rgba(255,255,255,0.5)", fontSize: "12px", padding: "4px 8px",
            fontFamily: "inherit",
          }}>ESC</button>
        </div>

        {/* Genre filters */}
        <div style={{
          display: "flex",
          gap: "8px",
          overflowX: "auto",
          paddingBottom: "12px",
          marginBottom: "8px",
          scrollbarWidth: "none",
        }}>
          {GENRES.map(g => (
            <button key={g} onClick={() => setActiveGenre(g)} style={{
              flexShrink: 0,
              padding: "7px 16px",
              borderRadius: "99px",
              background: activeGenre === g ? "linear-gradient(135deg, #a855f7, #ec4899)" : "rgba(255,255,255,0.07)",
              border: activeGenre === g ? "none" : "1px solid rgba(255,255,255,0.1)",
              color: activeGenre === g ? "#fff" : "rgba(255,255,255,0.6)",
              fontSize: "13px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.2s",
              fontFamily: "inherit",
            }}>
              {g}
            </button>
          ))}
        </div>

        {/* Results count + API badge */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px", paddingLeft: "4px" }}>
          <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>
            {results.length} songs {query ? `matching "${query}"` : ""}
          </span>
          {query && (
            <span style={{ fontSize: "10px", color: "#a855f7", background: "rgba(168,85,247,0.1)", padding: "2px 7px", borderRadius: "6px", fontWeight: "700" }}>
              JioSaavn + Deezer
            </span>
          )}
        </div>

        {/* Results */}
        <div style={{
          flex: 1,
          overflowY: "auto",
          borderRadius: "14px",
          background: "rgba(14,14,20,0.8)",
          border: "1px solid rgba(255,255,255,0.06)",
          padding: "8px",
        }}>
          {results.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "rgba(255,255,255,0.35)" }}>
              <div style={{ fontSize: "2rem", marginBottom: "12px" }}>🔍</div>
              <div style={{ fontSize: "15px", fontWeight: "600", marginBottom: "6px" }}>No songs found</div>
              <div style={{ fontSize: "13px" }}>Try a different search term or genre</div>
            </div>
          ) : (
            results.map(song => (
              <SongRow
                key={`${song.id}-${song.externalId ?? ""}`}
                song={song}
                onPlay={() => play(song, results.filter(s => s.id !== song.id))}
                isPlaying={isPlaying}
                isActive={currentSong?.id === song.id}
              />
            ))
          )}
        </div>
      </div>

      <style>{`
        @keyframes soundwave {
          0%, 100% { transform: scaleY(0.3); }
          50% { transform: scaleY(1); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
