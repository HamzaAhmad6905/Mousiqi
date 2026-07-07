import { useState } from "react";
import { usePlayer } from "../context/PlayerContext";
import { useUser } from "../context/UserContext";

interface ExpandedPlayerProps {
  onClose: () => void;
  onShare: () => void;
}

export default function ExpandedPlayer({ onClose, onShare }: ExpandedPlayerProps) {
  const {
    currentSong, isPlaying, progress, volume, isMuted,
    isShuffled, repeatMode, queue,
    toggle, next, prev, seek, setVolume, toggleMute,
    toggleShuffle, cycleRepeat, toggleLike, isLiked,
  } = usePlayer();
  const { addToPlaylist, playlists } = useUser();
  const [showAddTo, setShowAddTo] = useState(false);

  if (!currentSong) return null;

  const pct = Math.round(progress * 100);
  const elapsed = Math.floor(progress * currentSong.durationSec);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1500,
      background: `linear-gradient(180deg, ${currentSong.color}30 0%, #0a0a0f 40%, #080810 100%)`,
      backdropFilter: "blur(40px)",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      padding: "0 20px",
      overflowY: "auto",
    }}>
      {/* Top bar */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "20px 24px",
      }}>
        <button onClick={onClose} style={{
          background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "50%",
          width: "40px", height: "40px", cursor: "pointer", color: "#fff",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M7.41 18.59L8.83 20 12 16.83 15.17 20l1.41-1.41L12 14l-4.59 4.59zm9.18-13.18L15.17 4 12 7.17 8.83 4 7.41 5.41 12 10l4.59-4.59z"/>
          </svg>
        </button>
        <div style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "1px", color: "rgba(255,255,255,0.5)", textTransform: "uppercase" }}>
          Now Playing
        </div>
        <button onClick={onShare} style={{
          background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "50%",
          width: "40px", height: "40px", cursor: "pointer", color: "#fff",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
          </svg>
        </button>
      </div>

      {/* Main content */}
      <div style={{
        display: "flex", flexDirection: "column", alignItems: "center",
        width: "100%", maxWidth: "480px", paddingTop: "72px",
      }}>
        {/* Album art */}
        <div style={{
          width: "clamp(220px, 50vw, 280px)", height: "clamp(220px, 50vw, 280px)",
          borderRadius: "24px", flexShrink: 0,
          background: `linear-gradient(135deg, ${currentSong.color}, ${currentSong.color}66)`,
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: "36px",
          boxShadow: `0 40px 80px ${currentSong.color}50`,
        }}>
          <svg width="72" height="72" viewBox="0 0 24 24" fill="rgba(255,255,255,0.25)">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
          </svg>
        </div>

        {/* Song info */}
        <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
          <div>
            <div style={{ fontSize: "1.4rem", fontWeight: "800", marginBottom: "4px", letterSpacing: "-0.5px" }}>
              {currentSong.title}
            </div>
            <div style={{ fontSize: "15px", color: "rgba(255,255,255,0.6)" }}>{currentSong.artist}</div>
          </div>
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <button onClick={() => toggleLike(currentSong.id)} style={{
              background: "none", border: "none", cursor: "pointer",
              color: isLiked(currentSong.id) ? "#ec4899" : "rgba(255,255,255,0.4)",
              transition: "color 0.2s, transform 0.15s",
            }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = "scale(1.15)"}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = "scale(1)"}>
              <svg width="24" height="24" viewBox="0 0 24 24"
                fill={isLiked(currentSong.id) ? "#ec4899" : "none"}
                stroke="currentColor" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </button>
            <div style={{ position: "relative" }}>
              <button onClick={() => setShowAddTo(v => !v)} style={{
                background: "none", border: "none", cursor: "pointer",
                color: "rgba(255,255,255,0.4)", transition: "color 0.2s",
              }} title="Add to playlist">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
              </button>
              {showAddTo && playlists.length > 0 && (
                <div style={{
                  position: "absolute", bottom: "36px", right: 0,
                  background: "#1a1025", border: "1px solid rgba(168,85,247,0.3)",
                  borderRadius: "12px", padding: "8px", minWidth: "180px",
                  boxShadow: "0 20px 40px rgba(0,0,0,0.5)", zIndex: 10,
                }}>
                  {playlists.map(pl => (
                    <button key={pl.id}
                      onClick={() => { addToPlaylist(pl.id, currentSong); setShowAddTo(false); }}
                      style={{
                        display: "flex", alignItems: "center", gap: "8px",
                        width: "100%", padding: "8px 10px", borderRadius: "8px",
                        background: "none", border: "none", cursor: "pointer",
                        fontFamily: "inherit", color: "#fff", fontSize: "13px",
                        transition: "background 0.15s", textAlign: "left",
                      }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)"}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "none"}>
                      <span style={{ fontSize: "16px" }}>{pl.coverEmoji}</span>
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pl.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Progress */}
        <div style={{ width: "100%", marginBottom: "24px" }}>
          <div
            style={{ position: "relative", height: "4px", background: "rgba(255,255,255,0.15)", borderRadius: "99px", cursor: "pointer", marginBottom: "10px" }}
            onClick={e => {
              const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
              seek((e.clientX - rect.left) / rect.width);
            }}>
            <div style={{
              position: "absolute", inset: 0, borderRadius: "99px",
              width: `${pct}%`,
              background: `linear-gradient(90deg, ${currentSong.color}, #ec4899)`,
            }} />
            <div style={{
              position: "absolute", top: "50%",
              transform: "translate(-50%, -50%)", left: `${pct}%`,
              width: "14px", height: "14px", borderRadius: "50%",
              background: "#fff", boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
            }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)" }}>{fmt(elapsed)}</span>
            <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)" }}>{currentSong.duration}</span>
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: "flex", alignItems: "center", gap: "24px", marginBottom: "24px" }}>
          <button onClick={toggleShuffle} style={{
            background: "none", border: "none", cursor: "pointer",
            color: isShuffled ? "#a855f7" : "rgba(255,255,255,0.45)",
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/>
            </svg>
          </button>
          <button onClick={prev} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.7)" }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>
          </button>
          <button onClick={() => toggle()} style={{
            width: "64px", height: "64px", borderRadius: "50%",
            background: `linear-gradient(135deg, ${currentSong.color}, #ec4899)`,
            border: "none", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: `0 8px 32px ${currentSong.color}50`,
            flexShrink: 0,
          }}>
            {isPlaying
              ? <svg width="26" height="26" viewBox="0 0 24 24" fill="white"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
              : <svg width="26" height="26" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
            }
          </button>
          <button onClick={next} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.7)" }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>
          </button>
          <button onClick={cycleRepeat} style={{
            background: "none", border: "none", cursor: "pointer",
            color: repeatMode !== "none" ? "#a855f7" : "rgba(255,255,255,0.45)",
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              {repeatMode === "one"
                ? <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z"/>
                : <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>
              }
            </svg>
          </button>
        </div>

        {/* Volume */}
        <div style={{ width: "100%", display: "flex", alignItems: "center", gap: "12px", marginBottom: "28px" }}>
          <button onClick={toggleMute} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.5)", flexShrink: 0 }}>
            {isMuted || volume === 0
              ? <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06A8.99 8.99 0 0 0 17.73 19l1.73 1.73L20.46 19 5.27 3.73 4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>
              : <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg>
            }
          </button>
          <input type="range" min="0" max="1" step="0.01"
            value={isMuted ? 0 : volume}
            onChange={e => setVolume(parseFloat(e.target.value))}
            style={{ flex: 1, accentColor: "#a855f7" }} />
        </div>

        {/* Up next */}
        {queue.length > 0 && (
          <div style={{ width: "100%", paddingBottom: "20px" }}>
            <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "1px", color: "rgba(255,255,255,0.35)", textTransform: "uppercase", marginBottom: "10px" }}>Up Next</div>
            {queue.slice(0, 3).map(s => (
              <div key={s.id} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "8px 0" }}>
                <div style={{ width: "36px", height: "36px", borderRadius: "6px", background: `linear-gradient(135deg, ${s.color}, ${s.color}66)`, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "13px", fontWeight: "600", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.title}</div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>{s.artist}</div>
                </div>
                <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)" }}>{s.duration}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
