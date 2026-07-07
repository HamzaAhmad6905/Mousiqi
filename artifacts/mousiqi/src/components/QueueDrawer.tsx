import { usePlayer } from "../context/PlayerContext";

interface QueueDrawerProps {
  onClose: () => void;
}

export default function QueueDrawer({ onClose }: QueueDrawerProps) {
  const { currentSong, queue, isPlaying, play, removeFromQueue, moveQueueItem } = usePlayer();

  return (
    <div style={{
      position: "fixed", right: 0, top: 0, bottom: "88px",
      width: "340px", background: "#13101a",
      borderLeft: "1px solid rgba(255,255,255,0.08)",
      display: "flex", flexDirection: "column",
      zIndex: 200, boxShadow: "-20px 0 60px rgba(0,0,0,0.5)",
      animation: "slideInRight 0.25s ease",
    }}>
      {/* Header */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "20px 20px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)", flexShrink: 0,
      }}>
        <div>
          <div style={{ fontWeight: "800", fontSize: "16px" }}>Play Queue</div>
          <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginTop: "2px" }}>
            {queue.length} song{queue.length !== 1 ? "s" : ""} up next
          </div>
        </div>
        <button onClick={onClose} style={{
          background: "rgba(255,255,255,0.08)", border: "none", borderRadius: "50%",
          width: "34px", height: "34px", cursor: "pointer", color: "rgba(255,255,255,0.7)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
        </button>
      </div>

      {/* Now Playing */}
      {currentSong && (
        <div style={{ padding: "14px 20px", flexShrink: 0 }}>
          <div style={{ fontSize: "10px", fontWeight: "700", letterSpacing: "1px", color: "rgba(255,255,255,0.3)", textTransform: "uppercase", marginBottom: "10px" }}>
            Now Playing
          </div>
          <div style={{
            display: "flex", alignItems: "center", gap: "12px",
            padding: "10px 12px", borderRadius: "10px",
            background: `linear-gradient(135deg, ${currentSong.color}20, rgba(168,85,247,0.08))`,
            border: `1px solid ${currentSong.color}30`,
          }}>
            <div style={{
              width: "40px", height: "40px", borderRadius: "8px",
              background: `linear-gradient(135deg, ${currentSong.color}, ${currentSong.color}66)`,
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              {isPlaying ? (
                <div style={{ display: "flex", gap: "2px", alignItems: "flex-end", height: "16px" }}>
                  {[1, 2, 3].map(k => (
                    <div key={k} style={{
                      width: "3px", borderRadius: "2px", background: "#fff",
                      animation: `soundwave ${0.5 + k * 0.15}s ease-in-out infinite alternate`,
                    }} />
                  ))}
                </div>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: "13px", fontWeight: "700", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{currentSong.title}</div>
              <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", marginTop: "2px" }}>{currentSong.artist}</div>
            </div>
            <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", flexShrink: 0 }}>{currentSong.duration}</span>
          </div>
        </div>
      )}

      <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", margin: "0 20px" }} />

      {/* Queue */}
      <div style={{ flex: 1, overflowY: "auto" }} className="queue-scroll">
        {queue.length === 0 ? (
          <div style={{ padding: "40px 20px", textAlign: "center" }}>
            <div style={{ fontSize: "32px", marginBottom: "12px" }}>🎵</div>
            <div style={{ fontSize: "14px", color: "rgba(255,255,255,0.4)", lineHeight: "1.6" }}>
              Queue is empty.<br />Play a song from Browse to fill it up.
            </div>
          </div>
        ) : (
          <div style={{ padding: "8px 12px" }}>
            <div style={{ fontSize: "10px", fontWeight: "700", letterSpacing: "1px", color: "rgba(255,255,255,0.3)", textTransform: "uppercase", padding: "8px 8px 4px" }}>
              Next Up
            </div>
            {queue.map((song, i) => (
              <div key={`${song.id}-${i}`} style={{
                display: "flex", alignItems: "center", gap: "10px",
                padding: "8px", borderRadius: "8px", transition: "background 0.15s",
              }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "none"}>
                {/* Drag handle */}
                <div style={{ color: "rgba(255,255,255,0.2)", cursor: "grab", flexShrink: 0 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11 18c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm-2-8c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0-6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6 4c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                  </svg>
                </div>

                <div style={{
                  width: "36px", height: "36px", borderRadius: "6px",
                  background: `linear-gradient(135deg, ${song.color}, ${song.color}66)`,
                  flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="rgba(255,255,255,0.7)">
                    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                  </svg>
                </div>

                <div style={{ flex: 1, minWidth: 0, cursor: "pointer" }} onClick={() => play(song, queue.slice(i + 1))}>
                  <div style={{ fontSize: "13px", fontWeight: "600", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.title}</div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)", marginTop: "1px" }}>{song.artist}</div>
                </div>

                <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", flexShrink: 0 }}>{song.duration}</span>

                {/* Reorder */}
                <div style={{ display: "flex", flexDirection: "column", gap: "2px", flexShrink: 0 }}>
                  <button
                    onClick={() => i > 0 && moveQueueItem(i, i - 1)}
                    disabled={i === 0}
                    style={{
                      background: "none", border: "none", cursor: i > 0 ? "pointer" : "default",
                      color: i > 0 ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.1)",
                      padding: "1px", lineHeight: 1,
                    }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M7 14l5-5 5 5z"/></svg>
                  </button>
                  <button
                    onClick={() => i < queue.length - 1 && moveQueueItem(i, i + 1)}
                    disabled={i === queue.length - 1}
                    style={{
                      background: "none", border: "none", cursor: i < queue.length - 1 ? "pointer" : "default",
                      color: i < queue.length - 1 ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.1)",
                      padding: "1px", lineHeight: 1,
                    }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M7 10l5 5 5-5z"/></svg>
                  </button>
                </div>

                <button onClick={() => removeFromQueue(i)} style={{
                  background: "none", border: "none", cursor: "pointer",
                  color: "rgba(255,255,255,0.2)", padding: "2px", flexShrink: 0,
                  transition: "color 0.15s",
                }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "#ec4899"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.2)"}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        .queue-scroll::-webkit-scrollbar { width: 4px; }
        .queue-scroll::-webkit-scrollbar-track { background: transparent; }
        .queue-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 99px; }
        @keyframes soundwave { 0%, 100% { height: 4px; } 50% { height: 14px; } }
      `}</style>
    </div>
  );
}
