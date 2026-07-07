import { useEffect, useState } from "react";
import { usePlayer } from "../context/PlayerContext";
import type { Song } from "../data/songs";
import { getMusicCharts } from "../services/musicService";

function SkeletonRow() {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: "14px",
      padding: "12px 16px",
      background: "rgba(22,22,31,0.7)",
      borderRadius: "14px",
      border: "1px solid rgba(255,255,255,0.05)",
    }}>
      <div style={{ width: "22px", height: "16px", background: "rgba(255,255,255,0.08)", borderRadius: "4px", flexShrink: 0 }} />
      <div style={{ width: "44px", height: "44px", borderRadius: "8px", background: "rgba(255,255,255,0.08)", flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div style={{ height: "12px", background: "rgba(255,255,255,0.08)", borderRadius: "4px", marginBottom: "6px", width: "60%" }} />
        <div style={{ height: "10px", background: "rgba(255,255,255,0.05)", borderRadius: "4px", width: "40%" }} />
      </div>
      <div style={{ width: "36px", height: "10px", background: "rgba(255,255,255,0.05)", borderRadius: "4px" }} />
    </div>
  );
}

function ChartRow({ track, rank, allTracks }: { track: Song; rank: number; allTracks: Song[] }) {
  const { play, currentSong, isPlaying } = usePlayer();
  const [imgErr, setImgErr] = useState(false);
  const isActive = currentSong?.id === track.id;

  return (
    <div
      style={{
        display: "flex", alignItems: "center", gap: "14px",
        padding: "12px 16px",
        background: isActive ? "rgba(168,85,247,0.1)" : "rgba(22,22,31,0.7)",
        borderRadius: "14px",
        border: isActive ? "1px solid rgba(168,85,247,0.3)" : "1px solid rgba(255,255,255,0.05)",
        cursor: "pointer", transition: "all 0.2s ease",
      }}
      onClick={() => play(track, allTracks.filter(t => t.id !== track.id))}
      onMouseEnter={e => {
        if (!isActive) {
          (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.06)";
          (e.currentTarget as HTMLElement).style.borderColor = "rgba(168,85,247,0.15)";
        }
      }}
      onMouseLeave={e => {
        if (!isActive) {
          (e.currentTarget as HTMLElement).style.background = "rgba(22,22,31,0.7)";
          (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.05)";
        }
      }}
    >
      {/* Rank */}
      <span style={{
        fontSize: "13px", fontWeight: "800",
        color: rank === 0 ? "#f59e0b" : rank === 1 ? "#9ca3af" : rank === 2 ? "#cd7c2f" : "rgba(255,255,255,0.25)",
        minWidth: "22px", textAlign: "center",
      }}>{rank + 1}</span>

      {/* Album art */}
      <div style={{
        width: "44px", height: "44px", borderRadius: "8px",
        background: `linear-gradient(135deg, ${track.color}, ${track.color}66)`,
        flexShrink: 0, position: "relative", overflow: "hidden",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {track.imageUrl && !imgErr ? (
          <>
            <img
              src={track.imageUrl}
              alt={track.title}
              onError={() => setImgErr(true)}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
            {isActive && isPlaying && (
              <div style={{
                position: "absolute", inset: 0, background: "rgba(0,0,0,0.55)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <div style={{ display: "flex", gap: "2px", alignItems: "flex-end", height: "18px" }}>
                  {[1,2,3].map(k => (
                    <div key={k} style={{
                      width: "3px", background: "#fff", borderRadius: "2px",
                      animation: `soundwave ${0.5 + k * 0.1}s ease-in-out infinite alternate`,
                      height: "100%",
                    }} />
                  ))}
                </div>
              </div>
            )}
          </>
        ) : isActive && isPlaying ? (
          <div style={{ display: "flex", gap: "2px", alignItems: "flex-end", height: "18px" }}>
            {[1,2,3].map(k => (
              <div key={k} style={{
                width: "3px", background: "#fff", borderRadius: "2px",
                animation: `soundwave ${0.5 + k * 0.1}s ease-in-out infinite alternate`,
                height: "100%",
              }} />
            ))}
          </div>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="rgba(255,255,255,0.8)">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
          </svg>
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: "13px", fontWeight: "600",
          color: isActive ? "#a855f7" : "#fff",
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>{track.title}</div>
        <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {track.artist}
        </div>
      </div>

      <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", minWidth: "32px", textAlign: "right" }}>{track.duration}</span>
    </div>
  );
}

export default function Charts() {
  const [tracks, setTracks] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMusicCharts().then(songs => {
      setTracks(songs.slice(0, 16));
      setLoading(false);
    });
  }, []);

  return (
    <section id="charts" style={{
      padding: "100px 0",
      background: "linear-gradient(180deg, #0a0a0f 0%, #0d0814 100%)",
    }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 5vw, 60px)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "40px", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <div className="section-label">Global Charts</div>
            <h2 className="section-title">What the world<br/>is listening to</h2>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }} className="charts-grid">
          {loading
            ? Array.from({ length: 16 }).map((_, i) => <SkeletonRow key={i} />)
            : tracks.map((track, i) => (
                <ChartRow key={track.externalId ?? track.id} track={track} rank={i} allTracks={tracks} />
              ))}
        </div>

        {!loading && tracks.length === 0 && (
          <p style={{ textAlign: "center", color: "rgba(255,255,255,0.3)", padding: "40px 0" }}>
            Charts loading... please refresh in a moment.
          </p>
        )}
      </div>

      <style>{`
        @media (max-width: 768px) { .charts-grid { grid-template-columns: 1fr !important; } }
        @keyframes soundwave { 0%, 100% { transform: scaleY(0.3); } 50% { transform: scaleY(1); } }
      `}</style>
    </section>
  );
}
