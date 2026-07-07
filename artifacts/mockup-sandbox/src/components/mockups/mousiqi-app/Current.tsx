import './_group.css';
import { useState, useRef, useEffect } from 'react';
import { SONGS } from './songs';
import type { Song } from './songs';

// ─── Types ────────────────────────────────────────────────────────────────────
type Page = "home" | "browse" | "library" | "profile" | "ai-mood" | "playlist" | "rising-stars" | "albums";

// ─── Lyrics util (inline) ─────────────────────────────────────────────────────
const LYRIC_POOLS: Record<string, string[]> = {
  pop: ["I've been running from the thought of you all night long","Something about the way you look when the light hits your eyes","Baby we can make it through the storm if we just hold on","Every time I close my eyes I see your face in the dark","You said forever and I believed every single word"],
  "hip-hop": ["Started from the bottom now I'm climbing every day","They said I'd never make it, look at me now","Real talk, I been grinding since before the break of dawn","Stack it up, don't stop, keep pushing past the top"],
  electronic: ["Pulse of the night running through my veins","Lose yourself inside the sound, let it take control","We are electric, we are infinite, we are alive","Feel the bass drop, let the frequency consume you"],
  rock: ["Turn it up, let the guitars bleed into the night","We were born to run and we ain't stopping now","Scream it loud, let the whole world hear your voice"],
  jazz: ["Midnight conversations over candlelight and wine","Smooth like velvet, warm like summer rain","The saxophone cries all the things that words can't say"],
  rnb: ["Baby come a little closer, I've got something to say","Every night without you is a little colder than the last","You've got that thing that makes me lose my mind"],
  latin: ["Esta noche bailamos hasta que salga el sol","Tu mirada me tiene perdido en el paraíso","Muévete conmigo, deja que la música te lleve"],
  kpop: ["We were made for nights like this, bright lights and open hearts","Every step we take together lights up the darkest sky"],
  classical: ["In the quiet between the notes I find your voice","Time stands still when the strings begin to weep"],
};

function getCurrentLyricLine(genre: string, progress: number): string {
  const key = genre.toLowerCase().replace(/[^a-z]/g, "").replace("hiphop", "hip-hop").replace("rnb", "rnb").replace("kpop", "kpop");
  let pool = LYRIC_POOLS.pop;
  for (const [k, v] of Object.entries(LYRIC_POOLS)) {
    if (key === k || key.includes(k.replace("-", ""))) { pool = v; break; }
  }
  const idx = Math.min(Math.floor(progress * pool.length), pool.length - 1);
  return pool[idx];
}

// ─── AudioVisualizer (stub — just idle wave animation) ─────────────────────────
function AudioVisualizer({ height = 48, color = "#a855f7" }: { height?: number; color?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const hex = color.replace("#", "");
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);

    const draw = () => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = `rgba(${r},${g},${b},0.25)`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const t = Date.now() / 1000;
      for (let x = 0; x < W; x++) {
        const y = H / 2 + Math.sin((x / W) * Math.PI * 4 + t * 2) * 3;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      rafRef.current = requestAnimationFrame(draw);
    };
    rafRef.current = requestAnimationFrame(draw);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [color]);

  return (
    <canvas ref={canvasRef} width={600} height={height * 2}
      style={{ width: "100%", height: `${height}px`, display: "block" }} />
  );
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────
function Sidebar({
  currentPage, onNavigate, onCreatePlaylist, onSearch, collapsed, onToggle,
}: {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onCreatePlaylist: () => void;
  onSearch: () => void;
  collapsed: boolean;
  onToggle: () => void;
}) {
  const [libraryOpen, setLibraryOpen] = useState(true);

  const navItems = [
    {
      id: "home" as Page, label: "Home",
      icon: (active: boolean) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
      ),
    },
    {
      id: "rising-stars" as Page, label: "Rising Stars", badge: "⭐",
      icon: (_active: boolean) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      ),
      starColor: "#f59e0b",
    },
    {
      id: "albums" as Page, label: "Albums",
      icon: (_active: boolean) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/>
        </svg>
      ),
    },
    {
      id: "ai-mood" as Page, label: "AI DJ", gradient: true,
      icon: (_active: boolean) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
        </svg>
      ),
    },
    {
      id: "library" as Page, label: "Library",
      icon: (active: boolean) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
        </svg>
      ),
    },
    {
      id: "profile" as Page, label: "Profile",
      icon: (_active: boolean) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
        </svg>
      ),
    },
  ];

  if (collapsed) {
    return (
      <aside style={{
        width: "60px", flexShrink: 0, height: "100%",
        background: "#0a0a0f", borderRight: "1px solid rgba(255,255,255,0.06)",
        display: "flex", flexDirection: "column", alignItems: "center",
        overflow: "hidden", transition: "width 0.25s ease",
      }}>
        <div style={{ padding: "18px 0 10px" }}>
          <button onClick={() => onNavigate("home")} style={{ background: "none", border: "none", cursor: "pointer" }}>
            <img src="/__mockup/images/mousiqi-logo.png" alt="Mousiqi" style={{ height: "40px", width: "40px", objectFit: "contain" }} />
          </button>
        </div>
        <button onClick={onToggle} title="Expand sidebar" style={{
          width: "32px", height: "32px", borderRadius: "8px",
          background: "rgba(255,255,255,0.06)", border: "none", cursor: "pointer",
          color: "rgba(255,255,255,0.5)", display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: "8px", transition: "all 0.15s",
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
        </button>
        <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", width: "40px", marginBottom: "8px" }} />
        <nav style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", width: "100%" }}>
          {navItems.map(item => {
            const active = currentPage === item.id;
            return (
              <button key={item.id} onClick={() => onNavigate(item.id)} title={item.label} style={{
                width: "42px", height: "42px", borderRadius: "10px",
                background: active ? "rgba(168,85,247,0.2)" : "none",
                border: "none", cursor: "pointer",
                color: active ? "#a855f7" : "rgba(255,255,255,0.55)",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.15s",
              }}>
                {item.icon(active)}
              </button>
            );
          })}
        </nav>
        <style>{`@keyframes pulse-dot { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:0.6; transform:scale(1.3); } }`}</style>
      </aside>
    );
  }

  return (
    <aside style={{
      width: "240px", flexShrink: 0, height: "100%",
      background: "#0a0a0f", borderRight: "1px solid rgba(255,255,255,0.06)",
      display: "flex", flexDirection: "column", overflow: "hidden",
      transition: "width 0.25s ease",
    }}>
      {/* Logo + collapse btn */}
      <div style={{ padding: "20px 16px 12px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button onClick={() => onNavigate("home")} style={{
          display: "flex", alignItems: "center", gap: "10px",
          background: "none", border: "none", cursor: "pointer",
        }}>
          <img src="/__mockup/images/mousiqi-logo.png" alt="Mousiqi" style={{ height: "44px", width: "44px", objectFit: "contain" }} />
          <span style={{
            fontSize: "18px", fontWeight: "800",
            background: "linear-gradient(135deg, #a855f7, #ec4899)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
          }}>Mousiqi</span>
        </button>
        <button onClick={onToggle} title="Collapse sidebar" style={{
          width: "28px", height: "28px", borderRadius: "6px",
          background: "rgba(255,255,255,0.06)", border: "none", cursor: "pointer",
          color: "rgba(255,255,255,0.4)", display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.15s", flexShrink: 0,
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z"/></svg>
        </button>
      </div>

      {/* Search shortcut */}
      <div style={{ padding: "0 12px 8px", flexShrink: 0 }}>
        <button onClick={onSearch} style={{
          display: "flex", alignItems: "center", gap: "8px",
          width: "100%", padding: "8px 12px", borderRadius: "8px",
          background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)",
          cursor: "pointer", fontFamily: "inherit", color: "rgba(255,255,255,0.4)",
          fontSize: "13px", transition: "all 0.15s",
        }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          Search music…
        </button>
      </div>

      {/* Main nav */}
      <nav style={{ padding: "4px 8px", flexShrink: 0 }}>
        {navItems.map(item => {
          const active = currentPage === item.id;
          const isRising = item.id === "rising-stars";
          const itemColor = isRising ? "#f59e0b" : (item as { gradient?: boolean }).gradient ? "#a855f7" : undefined;
          return (
            <button key={item.id} onClick={() => onNavigate(item.id)} style={{
              display: "flex", alignItems: "center", gap: "12px",
              width: "100%", padding: "10px 12px", borderRadius: "8px",
              background: active ? (isRising ? "rgba(245,158,11,0.15)" : "rgba(168,85,247,0.15)") : "none",
              border: "none", cursor: "pointer", fontFamily: "inherit",
              color: active ? (itemColor ?? "#a855f7") : "rgba(255,255,255,0.65)",
              fontSize: "14px", fontWeight: active ? "700" : "600",
              transition: "all 0.15s ease", textAlign: "left",
            }}>
              <span style={{ color: !active && itemColor ? itemColor : "currentColor", flexShrink: 0 }}>
                {item.icon(active)}
              </span>
              <span style={!active && (item as { gradient?: boolean }).gradient ? {
                background: "linear-gradient(135deg, #a855f7, #ec4899)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
                fontWeight: "700",
              } : !active && isRising ? { color: "#f59e0b", fontWeight: "600" } : {}}>
                {item.label}
              </span>
              {item.id === "ai-mood" && (
                <span style={{
                  marginLeft: "auto", fontSize: "9px", fontWeight: "700", letterSpacing: "0.5px",
                  background: "linear-gradient(135deg, #a855f7, #ec4899)",
                  borderRadius: "4px", padding: "2px 5px", color: "#fff",
                }}>AI</span>
              )}
              {isRising && (
                <span style={{
                  marginLeft: "auto", fontSize: "9px", fontWeight: "800", letterSpacing: "0.3px",
                  background: "linear-gradient(135deg, #f59e0b, #ef4444)",
                  borderRadius: "4px", padding: "2px 5px", color: "#fff",
                }}>NEW</span>
              )}
            </button>
          );
        })}
      </nav>

      <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", margin: "8px 16px" }} />

      {/* Playlists */}
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "0 8px", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px" }}>
            <button onClick={() => setLibraryOpen(v => !v)} style={{
              display: "flex", alignItems: "center", gap: "6px",
              background: "none", border: "none", cursor: "pointer",
              color: "rgba(255,255,255,0.45)", fontSize: "11px", fontWeight: "700",
              letterSpacing: "1px", textTransform: "uppercase", fontFamily: "inherit",
            }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"
                style={{ transform: libraryOpen ? "rotate(0deg)" : "rotate(-90deg)", transition: "transform 0.2s" }}>
                <path d="M7 10l5 5 5-5z"/>
              </svg>
              Playlists
            </button>
            <button onClick={onCreatePlaylist} title="New playlist" style={{
              width: "24px", height: "24px", borderRadius: "50%",
              background: "rgba(255,255,255,0.08)", border: "none",
              cursor: "pointer", color: "rgba(255,255,255,0.6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.15s",
            }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13H13v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
            </button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "0 8px 8px" }}>
          {libraryOpen && (
            <div style={{ padding: "12px", textAlign: "center" }}>
              <div style={{ fontSize: "28px", marginBottom: "8px" }}>🎵</div>
              <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", lineHeight: "1.5" }}>Create your first<br />playlist</p>
              <button onClick={onCreatePlaylist} style={{
                marginTop: "10px", fontSize: "12px", fontWeight: "700",
                background: "rgba(168,85,247,0.15)", border: "1px solid rgba(168,85,247,0.3)",
                color: "#a855f7", borderRadius: "99px", padding: "6px 14px",
                cursor: "pointer", fontFamily: "inherit",
              }}>Create playlist</button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .sidebar-scroll::-webkit-scrollbar { width: 4px; }
        .sidebar-scroll::-webkit-scrollbar-track { background: transparent; }
        .sidebar-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 99px; }
        @keyframes soundwave { 0%, 100% { height: 4px; } 50% { height: 14px; } }
      `}</style>
    </aside>
  );
}

// ─── MusicPlayer ──────────────────────────────────────────────────────────────
function VolumeIcon({ muted, level }: { muted: boolean; level: number }) {
  if (muted || level === 0) return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
    </svg>
  );
  if (level < 0.5) return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z"/>
    </svg>
  );
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
    </svg>
  );
}

function PlayerIconBtn({ onClick, title, children, color }: { onClick: () => void; title: string; children: React.ReactNode; color?: string }) {
  return (
    <button onClick={onClick} title={title} style={{
      background: "none", border: "none", cursor: "pointer",
      color: "rgba(255,255,255,0.38)", padding: "5px", borderRadius: "6px", transition: "all 0.2s",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}
    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = color || "#fff"; (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; }}
    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.38)"; (e.currentTarget as HTMLElement).style.background = "none"; }}>
      {children}
    </button>
  );
}

function MusicPlayer({
  currentSong, isPlaying, progress, volume, isMuted,
  isShuffled, repeatMode, smartDJActive,
  onToggle, onNext, onPrev, onSeek, onSetVolume, onToggleMute,
  onToggleShuffle, onCycleRepeat, onToggleLike, isLiked, onToggleSmartDJ,
  onExpand, onShare, onKaraoke, onQueue, onEQ,
}: {
  currentSong: Song | null;
  isPlaying: boolean;
  progress: number;
  volume: number;
  isMuted: boolean;
  isShuffled: boolean;
  repeatMode: "none" | "one" | "all";
  smartDJActive: boolean;
  onToggle: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (pct: number) => void;
  onSetVolume: (v: number) => void;
  onToggleMute: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onToggleLike: (id: number) => void;
  isLiked: (id: number) => boolean;
  onToggleSmartDJ: () => void;
  onExpand: () => void;
  onShare: () => void;
  onKaraoke: () => void;
  onQueue: () => void;
  onEQ: () => void;
}) {
  const effectiveVolume = isMuted ? 0 : volume;
  const elapsed = currentSong ? (() => {
    const sec = Math.floor(progress * currentSong.durationSec);
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  })() : "0:00";

  const currentLyric = currentSong ? getCurrentLyricLine(currentSong.genre, progress) : "";

  if (!currentSong) {
    return (
      <div style={{
        gridColumn: "1 / span 2", height: "88px",
        background: "rgba(14,14,20,0.98)", backdropFilter: "blur(24px)",
        borderTop: "1px solid rgba(255,255,255,0.08)",
        display: "flex", alignItems: "center", justifyContent: "center", gap: "12px",
        color: "rgba(255,255,255,0.25)",
      }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ opacity: 0.4 }}>
          <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
        </svg>
        <span style={{ fontSize: "13px" }}>Browse songs and click play to start listening</span>
      </div>
    );
  }

  return (
    <div style={{
      gridColumn: "1 / span 2", height: "88px",
      background: "rgba(11,10,17,0.98)", backdropFilter: "blur(24px)",
      borderTop: "1px solid rgba(255,255,255,0.08)",
      display: "flex", alignItems: "center", padding: "0 14px", gap: "10px",
      userSelect: "none", zIndex: 100, position: "relative", overflow: "hidden",
    }}>
      {/* Ambient glow */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background: `radial-gradient(ellipse at 25% 50%, ${currentSong.color}18, transparent 55%)`,
        transition: "background 1.5s ease",
      }} />

      {/* Visualizer background */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.35 }}>
        <AudioVisualizer height={88} color={currentSong.color} />
      </div>

      {/* Song info */}
      <div style={{
        display: "flex", alignItems: "center", gap: "10px",
        width: "240px", flexShrink: 0, cursor: "pointer", position: "relative", zIndex: 1,
      }} onClick={onExpand} title="Open full player">
        <div style={{
          width: "50px", height: "50px", borderRadius: "10px", flexShrink: 0,
          background: `linear-gradient(135deg, ${currentSong.color}, ${currentSong.color}66)`,
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: `0 4px 16px ${currentSong.color}40`,
        }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="rgba(255,255,255,0.9)">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
          </svg>
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: "13px", fontWeight: "700", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{currentSong.title}</div>
          <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{currentSong.artist}</div>
          {currentLyric && isPlaying && (
            <div style={{
              fontSize: "10px", color: `${currentSong.color}cc`,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              fontStyle: "italic", marginTop: "1px",
              animation: "fadeIn 0.6s ease",
            }}>🎤 {currentLyric}</div>
          )}
        </div>
        <div style={{ display: "flex", gap: "2px", flexShrink: 0 }}>
          <button onClick={e => { e.stopPropagation(); onToggleLike(currentSong.id); }} style={{
            background: "none", border: "none", cursor: "pointer",
            color: isLiked(currentSong.id) ? "#ec4899" : "rgba(255,255,255,0.4)",
            transition: "color 0.2s, transform 0.15s", padding: "5px",
          }}>
            <svg width="15" height="15" viewBox="0 0 24 24"
              fill={isLiked(currentSong.id) ? "#ec4899" : "none"}
              stroke="currentColor" strokeWidth="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
          <button onClick={e => { e.stopPropagation(); onShare(); }} style={{
            background: "none", border: "none", cursor: "pointer",
            color: "rgba(255,255,255,0.3)", transition: "color 0.2s", padding: "5px",
          }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Center controls */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", position: "relative", zIndex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          {/* Smart DJ */}
          <button onClick={onToggleSmartDJ} title={smartDJActive ? "Smart DJ On" : "Enable Smart DJ"} style={{
            background: smartDJActive ? "rgba(168,85,247,0.15)" : "none", border: "none", cursor: "pointer",
            color: smartDJActive ? "#a855f7" : "rgba(255,255,255,0.4)",
            padding: "4px 6px", borderRadius: "6px", transition: "all 0.2s",
            display: "flex", alignItems: "center", gap: "3px", fontSize: "10px", fontFamily: "inherit", fontWeight: "700",
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>
            {smartDJActive && <span>DJ</span>}
          </button>

          <button onClick={onToggleShuffle} title="Shuffle" style={{
            background: "none", border: "none", cursor: "pointer",
            color: isShuffled ? "#a855f7" : "rgba(255,255,255,0.4)", transition: "color 0.2s", padding: "4px",
          }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
              <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/>
            </svg>
          </button>
          <button onClick={onPrev} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.7)", padding: "4px", transition: "transform 0.15s" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>
          </button>
          <button onClick={onToggle} style={{
            width: "40px", height: "40px", borderRadius: "50%",
            background: "linear-gradient(135deg, #a855f7, #ec4899)",
            border: "none", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 16px rgba(168,85,247,0.4)", transition: "transform 0.15s",
          }}>
            {isPlaying
              ? <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
              : <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
            }
          </button>
          <button onClick={onNext} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.7)", padding: "4px", transition: "transform 0.15s" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>
          </button>
          <button onClick={onCycleRepeat} title={`Repeat: ${repeatMode}`} style={{
            background: "none", border: "none", cursor: "pointer",
            color: repeatMode !== "none" ? "#a855f7" : "rgba(255,255,255,0.4)", transition: "color 0.2s", padding: "4px",
          }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
              {repeatMode === "one"
                ? <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z"/>
                : <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>
              }
            </svg>
          </button>
        </div>

        {/* Progress */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%", maxWidth: "520px" }}>
          <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", minWidth: "30px", textAlign: "right" }}>{elapsed}</span>
          <div style={{ flex: 1, height: "4px", borderRadius: "99px", background: "rgba(255,255,255,0.12)", cursor: "pointer", position: "relative" }}
          onClick={e => { const rect = (e.currentTarget as HTMLElement).getBoundingClientRect(); onSeek((e.clientX - rect.left) / rect.width); }}>
            <div style={{
              width: `${progress * 100}%`, height: "100%", borderRadius: "99px",
              background: `linear-gradient(90deg, ${currentSong.color}, #ec4899)`,
              position: "relative", transition: "width 0.5s linear",
            }}>
              <div style={{ position: "absolute", right: "-5px", top: "50%", transform: "translateY(-50%)", width: "11px", height: "11px", borderRadius: "50%", background: "#fff", boxShadow: "0 0 6px rgba(168,85,247,0.6)" }} />
            </div>
          </div>
          <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", minWidth: "30px" }}>{currentSong.duration}</span>
        </div>
      </div>

      {/* Right controls */}
      <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0, position: "relative", zIndex: 1 }}>
        <PlayerIconBtn onClick={onKaraoke} title="Karaoke" color="#a855f7">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 18.5a6 6 0 0 0 6-6v-4a6 6 0 0 0-12 0v4a6 6 0 0 0 6 6z"/>
            <path d="M19 10.5v2a7 7 0 0 1-14 0v-2"/>
            <line x1="12" y1="18.5" x2="12" y2="22"/><line x1="9" y1="22" x2="15" y2="22"/>
          </svg>
        </PlayerIconBtn>
        <PlayerIconBtn onClick={onEQ} title="Equalizer" color="#a855f7">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/>
            <line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/>
            <line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>
            <line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/>
            <line x1="17" y1="16" x2="23" y2="16"/>
          </svg>
        </PlayerIconBtn>
        <PlayerIconBtn onClick={onQueue} title="Queue" color="#a855f7">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
            <line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/>
            <line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
          </svg>
        </PlayerIconBtn>

        <button onClick={onToggleMute} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.5)", transition: "color 0.2s", padding: "4px" }}>
          <VolumeIcon muted={isMuted} level={volume} />
        </button>
        <div style={{ width: "68px", height: "4px", borderRadius: "99px", background: "rgba(255,255,255,0.12)", cursor: "pointer" }}
        onClick={e => { const rect = (e.currentTarget as HTMLElement).getBoundingClientRect(); onSetVolume((e.clientX - rect.left) / rect.width); }}>
          <div style={{ width: `${effectiveVolume * 100}%`, height: "100%", borderRadius: "99px", background: "linear-gradient(90deg,#a855f7,#ec4899)" }} />
        </div>

        <PlayerIconBtn onClick={onExpand} title="Expand player">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/>
            <line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>
          </svg>
        </PlayerIconBtn>
      </div>
    </div>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
const LOGO_URL = "/__mockup/images/mousiqi-logo.png";
const PREVIEW_SONGS = SONGS.slice(1, 4);

function SoundWave() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "4px", height: "60px" }}>
      {Array.from({ length: 28 }).map((_, i) => (
        <div key={i} style={{
          width: "3px", borderRadius: "99px",
          background: "linear-gradient(to top, #a855f7, #ec4899)",
          animation: `soundwave ${0.6 + (i % 7) * 0.1}s ease-in-out infinite alternate`,
          animationDelay: `${i * 0.05}s`,
          height: "100%", transformOrigin: "bottom",
        }} />
      ))}
    </div>
  );
}

function Hero({ onBrowse }: { onBrowse: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const particles: { x: number; y: number; vx: number; vy: number; r: number; alpha: number }[] = [];
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.width, y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 2.5 + 0.5, alpha: Math.random() * 0.5 + 0.1,
      });
    }
    let animId: number;
    function animate() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(168,85,247,${p.alpha})`;
        ctx.fill();
      });
      animId = requestAnimationFrame(animate);
    }
    animate();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <section style={{
      position: "relative", minHeight: "100vh",
      display: "flex", alignItems: "center",
      overflow: "hidden",
      background: "linear-gradient(180deg, #0d0814 0%, #0a0a0f 100%)",
    }}>
      <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: "20%", left: "10%", width: "500px", height: "500px", background: "radial-gradient(circle, rgba(168,85,247,0.2) 0%, transparent 70%)", pointerEvents: "none", animation: "float 6s ease-in-out infinite" }} />
      <div style={{ position: "absolute", bottom: "20%", right: "5%", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(236,72,153,0.15) 0%, transparent 70%)", pointerEvents: "none", animation: "float 8s ease-in-out infinite reverse" }} />

      <div style={{
        position: "relative", zIndex: 10, width: "100%",
        maxWidth: "1280px", margin: "0 auto",
        padding: "100px clamp(20px, 5vw, 60px) 80px",
        display: "grid", gridTemplateColumns: "1fr 1fr",
        gap: "60px", alignItems: "center",
      }} className="hero-grid">
        <div>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "8px",
            background: "rgba(168,85,247,0.12)", border: "1px solid rgba(168,85,247,0.3)",
            borderRadius: "99px", padding: "6px 16px", marginBottom: "28px",
            animation: "fadeInUp 0.6s ease forwards",
          }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#a855f7", display: "inline-block", animation: "pulse-glow 2s infinite" }} />
            <span style={{ fontSize: "12px", fontWeight: "600", color: "#c084fc", letterSpacing: "1px" }}>
              NOW STREAMING · 230+ TRACKS
            </span>
          </div>

          <h1 style={{
            fontSize: "clamp(2.8rem, 6vw, 5rem)", fontWeight: "900",
            lineHeight: "1.05", letterSpacing: "-2px", marginBottom: "28px",
            animation: "fadeInUp 0.6s 0.1s ease both",
          }}>
            Music without{" "}
            <span style={{ background: "linear-gradient(135deg, #a855f7, #ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>limits.</span>
            <br />
            Sound without{" "}
            <span style={{ background: "linear-gradient(135deg, #8b5cf6, #a855f7)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>boundaries.</span>
          </h1>

          <p style={{
            fontSize: "1.15rem", color: "rgba(255,255,255,0.65)",
            lineHeight: "1.75", marginBottom: "40px", maxWidth: "480px",
            animation: "fadeInUp 0.6s 0.2s ease both",
          }}>
            Discover, stream, and share music. AI-powered recommendations, real-time synthesis, and a dedicated stage for rising talent — all in one place.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", marginBottom: "48px", animation: "fadeInUp 0.6s 0.3s ease both" }}>
            <button onClick={onBrowse} className="btn-primary" style={{ fontSize: "15px", padding: "16px 36px" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              Start listening free
            </button>
            <button className="btn-outline" style={{ fontSize: "15px", padding: "14px 36px" }}>
              Explore Features
            </button>
          </div>

          <div style={{ display: "flex", gap: "40px", flexWrap: "wrap", animation: "fadeInUp 0.6s 0.4s ease both" }}>
            {[{ value: "200+", label: "Tracks" }, { value: "10+", label: "Genres" }, { value: "Free", label: "to Join" }].map(stat => (
              <div key={stat.label}>
                <div style={{ fontSize: "1.8rem", fontWeight: "900", background: "linear-gradient(135deg, #a855f7, #ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", letterSpacing: "-1px" }}>{stat.value}</div>
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", fontWeight: "500", marginTop: "2px" }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — Player mockup */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", animation: "fadeInUp 0.8s 0.2s ease both" }} className="hero-right">
          <div style={{
            background: "rgba(22,22,31,0.9)", border: "1px solid rgba(168,85,247,0.2)",
            borderRadius: "24px", padding: "28px", backdropFilter: "blur(20px)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.5), 0 0 60px rgba(168,85,247,0.15)",
          }}>
            <div style={{ display: "flex", gap: "20px", alignItems: "center", marginBottom: "24px" }}>
              <div style={{
                width: "80px", height: "80px", borderRadius: "16px",
                background: "linear-gradient(135deg, #7c3aed, #ec4899)",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0, animation: "pulse-glow 3s infinite",
              }}>
                <img src={LOGO_URL} alt="now playing" style={{ width: "52px", height: "52px", objectFit: "contain" }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "17px", fontWeight: "700", marginBottom: "4px" }}>{SONGS[0].title}</div>
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.55)", marginBottom: "8px" }}>{SONGS[0].artist}</div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "10px", fontWeight: "700", letterSpacing: "1px", background: "linear-gradient(135deg, #a855f7, #ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>LOSSLESS</span>
                  <span style={{ width: "4px", height: "4px", borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "inline-block" }} />
                  <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", letterSpacing: "0.5px" }}>HI-FI · 24-BIT</span>
                </div>
              </div>
              <button style={{ width: "36px", height: "36px", borderRadius: "50%", background: "rgba(168,85,247,0.15)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="rgba(168,85,247,1)"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
              </button>
            </div>
            <div style={{ marginBottom: "20px" }}><SoundWave /></div>
            <div style={{ marginBottom: "16px" }}>
              <div style={{ height: "4px", background: "rgba(255,255,255,0.1)", borderRadius: "99px", overflow: "hidden" }}>
                <div style={{ width: "38%", height: "100%", background: "linear-gradient(90deg, #a855f7, #ec4899)", borderRadius: "99px" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px" }}>
                <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>1:25</span>
                <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>{SONGS[0].duration}</span>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "20px" }}>
              <button style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.5)" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>
              </button>
              <button style={{ width: "52px", height: "52px", borderRadius: "50%", background: "linear-gradient(135deg, #a855f7, #ec4899)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 20px rgba(168,85,247,0.5)" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
              </button>
              <button style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.5)" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 18 14.5 12 6 6v12zm10-12v12h2V6h-2z"/></svg>
              </button>
            </div>
          </div>

          <div style={{ background: "rgba(22,22,31,0.7)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "16px", padding: "16px 20px", backdropFilter: "blur(20px)" }}>
            <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "1.5px", color: "rgba(255,255,255,0.4)", marginBottom: "12px" }}>UP NEXT</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {PREVIEW_SONGS.map((song, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: `linear-gradient(135deg, ${song.color}, #0a0a0f)`, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="rgba(255,255,255,0.7)"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "13px", fontWeight: "600", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.title}</div>
                    <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)" }}>{song.artist}</div>
                  </div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)" }}>{song.duration}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "120px", background: "linear-gradient(transparent, #0a0a0f)", pointerEvents: "none" }} />

      <style>{`
        @media (max-width: 900px) {
          .hero-grid { grid-template-columns: 1fr !important; }
          .hero-right { display: none !important; }
        }
        @keyframes soundwave { 0%, 100% { transform: scaleY(0.2); } 50% { transform: scaleY(1); } }
        @keyframes pulse-glow { 0%, 100% { box-shadow: 0 0 20px rgba(168,85,247,0.3); } 50% { box-shadow: 0 0 40px rgba(168,85,247,0.7); } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-20px); } }
      `}</style>
    </section>
  );
}

// ─── FeaturedPlaylists ────────────────────────────────────────────────────────
const PLAYLISTS_DATA = [
  { name: "Today's Top Hits", desc: "The biggest songs right now", gradient: "linear-gradient(135deg, #a855f7, #7c3aed)", emoji: "🔥", count: 10 },
  { name: "Chill Vibes", desc: "Relax and unwind", gradient: "linear-gradient(135deg, #06b6d4, #3b82f6)", emoji: "🌊", count: 10 },
  { name: "Rap Caviar", desc: "Hip-hop's finest", gradient: "linear-gradient(135deg, #f59e0b, #ef4444)", emoji: "💎", count: 10 },
  { name: "Electronic Dreams", desc: "Pulse of the machine", gradient: "linear-gradient(135deg, #10b981, #06b6d4)", emoji: "⚡", count: 15 },
  { name: "R&B Soul", desc: "Timeless rhythm & blues", gradient: "linear-gradient(135deg, #ec4899, #a855f7)", emoji: "🎵", count: 11 },
  { name: "Indie Spotlight", desc: "Hidden gems & rising stars", gradient: "linear-gradient(135deg, #f97316, #eab308)", emoji: "✨", count: 10 },
  { name: "Workout Beast", desc: "Push your limits", gradient: "linear-gradient(135deg, #ef4444, #f97316)", emoji: "💪", count: 20 },
  { name: "Deep Focus", desc: "Music for concentration", gradient: "linear-gradient(135deg, #6366f1, #8b5cf6)", emoji: "🧠", count: 7 },
  { name: "K-Pop Hits", desc: "Best of K-Pop", gradient: "linear-gradient(135deg, #d946ef, #ec4899)", emoji: "⭐", count: 11 },
  { name: "Latin Fuego", desc: "Hottest Latin tracks", gradient: "linear-gradient(135deg, #f97316, #f59e0b)", emoji: "🌶️", count: 10 },
];

function FeaturedPlaylists() {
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
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  {dir === "left" ? <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/> : <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>}
                </svg>
              </button>
            ))}
          </div>
        </div>

        <div ref={scrollRef} className="scroll-container">
          {PLAYLISTS_DATA.map((p, i) => (
            <div key={i} style={{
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
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = "translateY(0)";
              el.style.boxShadow = "none";
            }}>
              <div style={{
                width: "100%", aspectRatio: "1", borderRadius: "10px",
                background: p.gradient,
                marginBottom: "12px",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "2.8rem",
              }}>
                {p.emoji}
              </div>
              <div style={{ fontSize: "13px", fontWeight: "700", marginBottom: "4px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
              <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", marginBottom: "4px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.desc}</div>
              <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)" }}>{p.count} tracks</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Genres ───────────────────────────────────────────────────────────────────
const GENRES_DATA = [
  { name: "Pop", color: "#a855f7", emoji: "🎤" },
  { name: "Hip-Hop", color: "#ec4899", emoji: "🎧" },
  { name: "Electronic", color: "#06b6d4", emoji: "🎛️" },
  { name: "R&B", color: "#f59e0b", emoji: "🎵" },
  { name: "Rock", color: "#ef4444", emoji: "🎸" },
  { name: "Jazz", color: "#10b981", emoji: "🎷" },
  { name: "Classical", color: "#8b5cf6", emoji: "🎻" },
  { name: "Latin", color: "#f97316", emoji: "🥁" },
  { name: "K-Pop", color: "#d946ef", emoji: "⭐" },
  { name: "Indie", color: "#84cc16", emoji: "🌿" },
];

function Genres() {
  return (
    <section style={{ padding: "80px 0", background: "linear-gradient(180deg, #0a0a0f 0%, #0d0814 100%)" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 5vw, 60px)" }}>
        <div style={{ marginBottom: "32px" }}>
          <div className="section-label">Browse</div>
          <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", fontWeight: "800", letterSpacing: "-0.5px" }}>Explore by genre</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "12px" }}>
          {GENRES_DATA.map((genre) => (
            <div key={genre.name} style={{
              aspectRatio: "1", borderRadius: "16px",
              background: `linear-gradient(135deg, ${genre.color}40, ${genre.color}18)`,
              border: `1px solid ${genre.color}30`,
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              gap: "10px", cursor: "pointer", transition: "all 0.2s ease",
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = "scale(1.06)";
              el.style.borderColor = `${genre.color}70`;
              el.style.boxShadow = `0 8px 30px ${genre.color}30`;
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = "scale(1)";
              el.style.borderColor = `${genre.color}30`;
              el.style.boxShadow = "none";
            }}>
              <span style={{ fontSize: "2.2rem" }}>{genre.emoji}</span>
              <span style={{ fontSize: "13px", fontWeight: "700", color: "#fff" }}>{genre.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Features ─────────────────────────────────────────────────────────────────
const FEATURES_DATA = [
  { title: "Rising Stars Stage", desc: "Discover emerging artists before they blow up. Curated new talent across every genre.", color: "#a855f7" },
  { title: "AI-Powered DJ", desc: "Tell our AI your mood and it crafts the perfect playlist in seconds.", color: "#ec4899" },
  { title: "Hi-Fi Lossless Audio", desc: "24-bit, 192kHz studio-quality audio. Hear every detail exactly as the artist recorded it.", color: "#8b5cf6" },
  { title: "Real-time Lyrics", desc: "Sync perfectly with every word. Karaoke mode, translation support, and lyrics in 12 languages.", color: "#f59e0b" },
  { title: "Offline Downloads", desc: "Download up to 10,000 songs for offline listening.", color: "#06b6d4" },
  { title: "Social & Group Sessions", desc: "Listen together with friends in real-time.", color: "#10b981" },
  { title: "Artist Backstage", desc: "Exclusive behind-the-scenes content, early releases, live sessions.", color: "#d946ef" },
  { title: "Privacy & No Ads", desc: "Premium users enjoy zero ads, private listening history, and full control over your data.", color: "#ef4444" },
  { title: "Multi-Device Sync", desc: "Seamlessly pick up on any device. Switch from phone to laptop to TV without missing a beat.", color: "#3b82f6" },
  { title: "Concert & Event Alerts", desc: "Get notified when your favorite artists announce tours near you.", color: "#f97316" },
  { title: "Smart Playlists", desc: "Auto-updating playlists based on your mood, activity, time of day, and listening history.", color: "#84cc16" },
  { title: "Cross-Platform", desc: "Available on iOS, Android, Mac, Windows, Web, Smart TVs, gaming consoles, and 2000+ smart devices.", color: "#6366f1" },
];

function Features() {
  return (
    <section id="features" style={{ padding: "100px 0", background: "linear-gradient(180deg, #0d0814 0%, #0a0a0f 100%)", position: "relative", overflow: "hidden" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 5vw, 60px)", position: "relative" }}>
        <div style={{ textAlign: "center", marginBottom: "64px" }}>
          <div className="section-label" style={{ display: "flex", justifyContent: "center" }}>Why Mousiqi</div>
          <h2 className="section-title" style={{ marginBottom: "16px" }}>
            Music, but{" "}
            <span style={{ background: "linear-gradient(135deg, #a855f7, #ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>reimagined</span>
          </h2>
          <p className="section-subtitle" style={{ margin: "0 auto" }}>
            Every feature built to bring you closer to the music you love.
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
          {FEATURES_DATA.map((feat, i) => (
            <div key={i} style={{
              background: "rgba(22,22,31,0.7)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "20px", padding: "28px",
              transition: "transform 0.25s, border-color 0.25s, box-shadow 0.25s",
              cursor: "default", position: "relative", overflow: "hidden",
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = "translateY(-4px)";
              el.style.borderColor = `${feat.color}50`;
              el.style.boxShadow = `0 16px 40px rgba(0,0,0,0.4), 0 0 30px ${feat.color}18`;
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = "translateY(0)";
              el.style.borderColor = "rgba(255,255,255,0.06)";
              el.style.boxShadow = "none";
            }}>
              <div style={{ position: "absolute", top: 0, left: 0, width: "100px", height: "100px", background: `radial-gradient(circle at top left, ${feat.color}14 0%, transparent 70%)`, pointerEvents: "none" }} />
              <div style={{ width: "52px", height: "52px", borderRadius: "14px", background: `${feat.color}18`, display: "flex", alignItems: "center", justifyContent: "center", color: feat.color, marginBottom: "18px" }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M9 19V6l12-3v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                </svg>
              </div>
              <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "8px" }}>{feat.title}</h3>
              <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", lineHeight: "1.7" }}>{feat.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Charts ───────────────────────────────────────────────────────────────────
const TOP_TRACKS = SONGS.slice(0, 16);

function Charts({ currentSong, onPlay }: { currentSong: Song | null; onPlay: (song: Song) => void }) {
  return (
    <section id="charts" style={{ padding: "100px 0", background: "linear-gradient(180deg, #0a0a0f 0%, #0d0814 100%)" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 5vw, 60px)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "40px", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <div className="section-label">Global Charts</div>
            <h2 className="section-title">What the world<br />is listening to</h2>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }} className="charts-grid">
          {TOP_TRACKS.map((track, i) => {
            const isActive = currentSong?.id === track.id;
            return (
              <div key={track.id} style={{
                display: "flex", alignItems: "center", gap: "14px",
                padding: "12px 16px",
                background: isActive ? "rgba(168,85,247,0.1)" : "rgba(22,22,31,0.7)",
                borderRadius: "14px",
                border: isActive ? "1px solid rgba(168,85,247,0.3)" : "1px solid rgba(255,255,255,0.05)",
                cursor: "pointer", transition: "all 0.2s ease",
              }} onClick={() => onPlay(track)}>
                <span style={{
                  fontSize: "13px", fontWeight: "800",
                  color: i === 0 ? "#f59e0b" : i === 1 ? "#9ca3af" : i === 2 ? "#cd7c2f" : "rgba(255,255,255,0.25)",
                  minWidth: "22px", textAlign: "center",
                }}>{i + 1}</span>
                <div style={{
                  width: "44px", height: "44px", borderRadius: "8px",
                  background: `linear-gradient(135deg, ${track.color}, ${track.color}66)`,
                  flexShrink: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="rgba(255,255,255,0.8)">
                    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                  </svg>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "13px", fontWeight: "600", color: isActive ? "#a855f7" : "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{track.title}</div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{track.artist}</div>
                </div>
                <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", whiteSpace: "nowrap" }}>{track.plays}</span>
                <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", minWidth: "32px", textAlign: "right" }}>{track.duration}</span>
              </div>
            );
          })}
        </div>
      </div>
      <style>{`@media (max-width: 768px) { .charts-grid { grid-template-columns: 1fr !important; } }`}</style>
    </section>
  );
}

// ─── AIFeatures ───────────────────────────────────────────────────────────────
const AI_CARDS = [
  { title: "Mood Detection", desc: "Tell our AI how you feel and it crafts the perfect playlist in seconds.", color: "#a855f7" },
  { title: "Smart Mix Engine", desc: "Analyzes tempo, key, and energy to create seamless DJ-style transitions.", color: "#ec4899" },
  { title: "Artist DNA", desc: "Discover hidden gems by mapping your favorite artists' musical DNA.", color: "#8b5cf6" },
  { title: "Context-Aware Radio", desc: "Knows if you're working out, studying, or sleeping — and adapts automatically.", color: "#06b6d4" },
];

function AIFeatures({ onBrowse }: { onBrowse: () => void }) {
  return (
    <section style={{ padding: "100px 0", background: "linear-gradient(180deg, #0d0814 0%, #110a1e 100%)", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: "50%", right: "-200px", transform: "translateY(-50%)", width: "600px", height: "600px", background: "radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 5vw, 60px)", position: "relative" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "80px", alignItems: "center" }} className="ai-grid">
          <div>
            <div className="section-label">AI-Powered</div>
            <h2 className="section-title" style={{ marginBottom: "20px" }}>
              Your personal{" "}
              <span style={{ background: "linear-gradient(135deg, #a855f7, #ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>DJ</span>
              ,<br />always on
            </h2>
            <p className="section-subtitle" style={{ marginBottom: "36px" }}>
              Mousiqi's AI doesn't just recommend music — it understands you. Every listen trains it to know you better.
            </p>
            <button onClick={onBrowse} style={{
              display: "inline-flex", alignItems: "center", gap: "10px",
              background: "linear-gradient(135deg, #a855f7, #ec4899)",
              color: "#fff", fontSize: "15px", fontWeight: "700",
              padding: "14px 30px", borderRadius: "99px",
              border: "none", cursor: "pointer", fontFamily: "inherit",
              transition: "transform 0.2s, box-shadow 0.2s",
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              Try AI Mood DJ
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            {AI_CARDS.map((card, i) => (
              <div key={i} style={{
                background: "rgba(22,22,31,0.8)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "18px", padding: "24px",
                transition: "transform 0.2s, border-color 0.2s",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)";
                (e.currentTarget as HTMLElement).style.borderColor = `${card.color}40`;
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.06)";
              }}>
                <div style={{ color: card.color, marginBottom: "12px" }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
                  </svg>
                </div>
                <div style={{ fontSize: "14px", fontWeight: "700", marginBottom: "8px" }}>{card.title}</div>
                <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", lineHeight: "1.6" }}>{card.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <style>{`@media (max-width: 900px) { .ai-grid { grid-template-columns: 1fr !important; } }`}</style>
    </section>
  );
}

// ─── Devices ──────────────────────────────────────────────────────────────────
const DEVICES_DATA = [
  { name: "iPhone & Android", desc: "Full-featured app with offline downloads, AI DJ, and Siri/Google integration.", color: "#a855f7" },
  { name: "Mac & Windows", desc: "Native desktop app with system-level integrations, keyboard shortcuts, and multi-window.", color: "#ec4899" },
  { name: "Smart TV", desc: "Stream on Apple TV, Android TV, Chromecast, Amazon Fire TV, and Samsung Smart TVs.", color: "#8b5cf6" },
  { name: "Game Consoles", desc: "Available on PlayStation 4/5 and Xbox. Game Mode adjusts volume to your gameplay.", color: "#06b6d4" },
  { name: "Smart Speakers", desc: "Works with Amazon Alexa, Google Home, Sonos, HomePod, and 100+ speaker brands.", color: "#f59e0b" },
  { name: "Web Browser", desc: "No installation needed. Stream directly from any modern browser with full feature support.", color: "#10b981" },
];

function Devices() {
  return (
    <section style={{ padding: "100px 0", background: "linear-gradient(180deg, #0a0a0f 0%, #0d0814 100%)" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 5vw, 60px)" }}>
        <div style={{ textAlign: "center", marginBottom: "60px" }}>
          <div className="section-label" style={{ display: "flex", justifyContent: "center" }}>Everywhere</div>
          <h2 className="section-title" style={{ marginBottom: "16px" }}>
            Music on every{" "}
            <span style={{ background: "linear-gradient(135deg, #a855f7, #ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>screen</span>
          </h2>
          <p className="section-subtitle" style={{ margin: "0 auto" }}>
            Mousiqi works on over 2,000 devices. Pick up where you left off, on any of them.
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
          {DEVICES_DATA.map((device, i) => (
            <div key={i} style={{
              display: "flex", gap: "18px", alignItems: "flex-start",
              padding: "24px",
              background: "rgba(22,22,31,0.7)", borderRadius: "18px",
              border: "1px solid rgba(255,255,255,0.05)",
              transition: "all 0.2s ease", cursor: "default",
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.borderColor = `${device.color}40`;
              el.style.background = "rgba(22,22,31,0.95)";
              el.style.transform = "translateY(-3px)";
              el.style.boxShadow = "0 12px 30px rgba(0,0,0,0.4)";
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.borderColor = "rgba(255,255,255,0.05)";
              el.style.background = "rgba(22,22,31,0.7)";
              el.style.transform = "translateY(0)";
              el.style.boxShadow = "none";
            }}>
              <div style={{ width: "60px", height: "60px", borderRadius: "16px", background: `${device.color}18`, display: "flex", alignItems: "center", justifyContent: "center", color: device.color, flexShrink: 0 }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18" strokeWidth="2"/>
                </svg>
              </div>
              <div>
                <div style={{ fontSize: "15px", fontWeight: "700", marginBottom: "6px" }}>{device.name}</div>
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", lineHeight: "1.6" }}>{device.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
const FOOTER_LINKS = {
  Company: ["About", "Press", "Blog"],
  Artists: ["For Artists", "Submit Music"],
  Support: ["Help Center", "Privacy Policy", "Terms of Use"],
};

function Footer({ onBrowse }: { onBrowse: () => void }) {
  void onBrowse;
  return (
    <footer style={{ background: "#080810", borderTop: "1px solid rgba(255,255,255,0.06)", padding: "64px 0 32px" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 5vw, 60px)" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: "48px", marginBottom: "56px" }} className="footer-grid">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
              <img src={LOGO_URL} alt="Mousiqi" style={{ height: "36px", width: "36px", objectFit: "contain" }} />
              <span style={{ fontSize: "20px", fontWeight: "800", background: "linear-gradient(135deg, #a855f7, #ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Mousiqi</span>
            </div>
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)", lineHeight: "1.8", maxWidth: "260px", marginBottom: "12px" }}>
              Premium music streaming. AI-powered recommendations, real Web Audio synthesis, and a spotlight for rising talent.
            </p>
            <div style={{ background: "rgba(168,85,247,0.08)", border: "1px solid rgba(168,85,247,0.2)", borderRadius: "10px", padding: "12px 14px", marginBottom: "20px" }}>
              <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", lineHeight: "1.6" }}>
                <strong style={{ color: "#c084fc" }}>Rising artist?</strong> Email us to get your song featured in our Rising Stars category.
              </p>
            </div>
          </div>
          {Object.entries(FOOTER_LINKS).map(([heading, items]) => (
            <div key={heading}>
              <h4 style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "1px", color: "rgba(255,255,255,0.4)", textTransform: "uppercase", marginBottom: "18px" }}>{heading}</h4>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "10px" }}>
                {items.map(item => (
                  <li key={item}>
                    <button style={{ fontSize: "13px", color: "rgba(255,255,255,0.55)", cursor: "pointer", background: "none", border: "none", fontFamily: "inherit", padding: 0, textAlign: "left", transition: "color 0.2s" }}
                    onMouseEnter={e => (e.currentTarget.style.color = "#fff")}
                    onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.55)")}>
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "28px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
          <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)" }}>© 2026 Mousiqi. All rights reserved.</p>
          <div style={{ display: "flex", gap: "24px" }}>
            {["Privacy", "Terms", "Cookies"].map(t => (
              <button key={t} style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", cursor: "pointer", background: "none", border: "none", fontFamily: "inherit", transition: "color 0.2s" }}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>
      <style>{`
        @media (max-width: 768px) { .footer-grid { grid-template-columns: 1fr 1fr !important; } }
        @media (max-width: 500px) { .footer-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </footer>
  );
}

// ─── Main Current component ───────────────────────────────────────────────────
export function Current() {
  const [page, setPage] = useState<Page>("home");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Player state (stubbed — no audio)
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolumeState] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<"none" | "one" | "all">("none");
  const [likedSongs, setLikedSongs] = useState<Set<number>>(new Set());
  const [smartDJActive, setSmartDJActive] = useState(false);

  const handlePlay = (song: Song) => {
    setCurrentSong(song);
    setIsPlaying(true);
    setProgress(0.3);
  };

  const handleToggle = () => {
    if (!currentSong) return;
    setIsPlaying(v => !v);
  };

  const handleToggleLike = (id: number) => {
    setLikedSongs(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const navigate = (p: Page) => setPage(p);
  const sidebarWidth = sidebarCollapsed ? "60px" : "240px";

  return (
    <div className="min-h-screen" style={{
      display: "grid",
      gridTemplateColumns: `${sidebarWidth} 1fr`,
      gridTemplateRows: "1fr 88px",
      height: "100vh",
      background: "#0a0a0f",
      color: "#fff",
      fontFamily: "'Montserrat', 'Inter', sans-serif",
      overflow: "hidden",
      transition: "grid-template-columns 0.25s ease",
    }}>
      {/* Sidebar */}
      <div style={{ gridRow: "1", gridColumn: "1", overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <Sidebar
          currentPage={page}
          onNavigate={navigate}
          onCreatePlaylist={() => {}}
          onSearch={() => {}}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(v => !v)}
        />
      </div>

      {/* Main content */}
      <div style={{ gridRow: "1", gridColumn: "2", overflowY: "auto", overflowX: "hidden", display: "flex", flexDirection: "column", position: "relative" }} className="main-scroll">
        {/* Ambient glow from current song */}
        {currentSong && (
          <div style={{
            position: "fixed", top: 0, right: 0, width: "55vw", height: "50vh",
            pointerEvents: "none", zIndex: 0,
            background: `radial-gradient(ellipse at top right, ${currentSong.color}15, transparent 65%)`,
            transition: "background 2s ease",
          }} />
        )}

        {/* Top bar */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "12px 24px", flexShrink: 0,
          background: "rgba(10,10,15,0.85)", backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          position: "sticky", top: 0, zIndex: 50,
        }}>
          <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", fontWeight: "600" }}>
            {page === "home" && "Home"}
            {page === "browse" && "Browse Songs"}
            {page === "library" && "Your Library"}
            {page === "profile" && "My Profile"}
            {page === "ai-mood" && "AI Mood DJ"}
            {page === "rising-stars" && "⭐ Rising Stars"}
            {page === "albums" && "💿 Albums"}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button style={{
              display: "flex", alignItems: "center", gap: "8px",
              background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "99px", padding: "8px 16px",
              color: "rgba(255,255,255,0.5)", cursor: "pointer", fontFamily: "inherit", fontSize: "13px",
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              Search
            </button>
            <button style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.7)", fontSize: "13px", fontWeight: "600", fontFamily: "inherit" }}>
              Sign in
            </button>
            <button style={{ background: "linear-gradient(135deg,#a855f7,#ec4899)", color: "#fff", border: "none", borderRadius: "99px", padding: "8px 18px", cursor: "pointer", fontSize: "13px", fontWeight: "700", fontFamily: "inherit" }}>
              Sign up free
            </button>
          </div>
        </div>

        {/* Page content */}
        <div style={{ flex: 1, position: "relative", zIndex: 1 }}>
          {page === "home" && (
            <>
              <Hero onBrowse={() => navigate("browse")} />
              <FeaturedPlaylists />
              <Genres />
              <Features />
              <Charts currentSong={currentSong} onPlay={handlePlay} />
              <AIFeatures onBrowse={() => navigate("ai-mood")} />
              <Devices />
              <Footer onBrowse={() => navigate("browse")} />
            </>
          )}
          {page !== "home" && (
            <div style={{ padding: "60px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", color: "rgba(255,255,255,0.4)", textAlign: "center" }}>
              <div style={{ fontSize: "4rem", marginBottom: "16px" }}>🎵</div>
              <div style={{ fontSize: "18px", fontWeight: "700", color: "#fff", marginBottom: "8px" }}>
                {page === "browse" && "Browse Songs"}
                {page === "library" && "Your Library"}
                {page === "profile" && "My Profile"}
                {page === "ai-mood" && "AI Mood DJ"}
                {page === "rising-stars" && "Rising Stars"}
                {page === "albums" && "Albums"}
              </div>
              <div style={{ fontSize: "14px", marginBottom: "24px" }}>This section is available in the full app</div>
              <button onClick={() => navigate("home")} style={{
                background: "linear-gradient(135deg, #a855f7, #ec4899)", color: "#fff", border: "none",
                borderRadius: "99px", padding: "10px 24px", cursor: "pointer", fontSize: "14px", fontWeight: "700", fontFamily: "inherit",
              }}>← Back to Home</button>
            </div>
          )}
        </div>
      </div>

      {/* Music Player */}
      <MusicPlayer
        currentSong={currentSong}
        isPlaying={isPlaying}
        progress={progress}
        volume={volume}
        isMuted={isMuted}
        isShuffled={isShuffled}
        repeatMode={repeatMode}
        smartDJActive={smartDJActive}
        onToggle={handleToggle}
        onNext={() => {}}
        onPrev={() => {}}
        onSeek={p => setProgress(p)}
        onSetVolume={v => setVolumeState(v)}
        onToggleMute={() => setIsMuted(v => !v)}
        onToggleShuffle={() => setIsShuffled(v => !v)}
        onCycleRepeat={() => setRepeatMode(m => m === "none" ? "all" : m === "all" ? "one" : "none")}
        onToggleLike={handleToggleLike}
        isLiked={id => likedSongs.has(id)}
        onToggleSmartDJ={() => setSmartDJActive(v => !v)}
        onExpand={() => {}}
        onShare={() => {}}
        onKaraoke={() => {}}
        onQueue={() => {}}
        onEQ={() => {}}
      />

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0f; color: #fff; }
        .main-scroll::-webkit-scrollbar { width: 6px; }
        .main-scroll::-webkit-scrollbar-track { background: transparent; }
        .main-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 99px; }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
      `}</style>
    </div>
  );
}
