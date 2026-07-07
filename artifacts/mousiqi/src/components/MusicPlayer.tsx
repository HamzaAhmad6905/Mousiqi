import { usePlayer } from "../context/PlayerContext";
import { useUser } from "../context/UserContext";
import { useEffect, useState, useRef } from "react";
import AudioVisualizer from "./AudioVisualizer";
import { getCurrentLyricLine } from "../utils/lyrics";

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

const SLEEP_OPTIONS = [{ label: "15 min", minutes: 15 }, { label: "30 min", minutes: 30 }, { label: "45 min", minutes: 45 }, { label: "60 min", minutes: 60 }, { label: "End of song", minutes: -1 }];

interface MusicPlayerProps {
  onExpand: () => void;
  onShare: () => void;
  onKaraoke: () => void;
  onQueue: () => void;
  onEQ: () => void;
}

export default function MusicPlayer({ onExpand, onShare, onKaraoke, onQueue, onEQ }: MusicPlayerProps) {
  const {
    currentSong, isPlaying, progress, volume, isMuted,
    isShuffled, repeatMode, smartDJActive,
    toggle, next, prev, seek, setVolume, toggleMute,
    toggleShuffle, cycleRepeat, toggleLike, isLiked, toggleSmartDJ,
    streamError, clearStreamError,
  } = usePlayer();

  // Auto-dismiss stream error toast
  useEffect(() => {
    if (!streamError) return;
    const t = setTimeout(() => clearStreamError(), 4500);
    return () => clearTimeout(t);
  }, [streamError, clearStreamError]);

  const { addToHistory, earnBadge } = useUser();

  const [sleepMenuOpen, setSleepMenuOpen] = useState(false);
  const [sleepSeconds, setSleepSeconds] = useState<number | null>(null);
  const [sleepEndOfSong, setSleepEndOfSong] = useState(false);
  const sleepRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sleepMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentSong) { addToHistory(currentSong); earnBadge("first_play"); }
  }, [currentSong?.id]);

  useEffect(() => {
    if (sleepSeconds === null) return;
    if (sleepRef.current) clearInterval(sleepRef.current);
    sleepRef.current = setInterval(() => {
      setSleepSeconds(prev => {
        if (prev === null || prev <= 1) { clearInterval(sleepRef.current!); if (isPlaying) toggle(); return null; }
        return prev - 1;
      });
    }, 1000);
    return () => { if (sleepRef.current) clearInterval(sleepRef.current); };
  }, [sleepSeconds !== null]);

  useEffect(() => {
    if (sleepEndOfSong && progress >= 0.98 && isPlaying) { toggle(); setSleepEndOfSong(false); }
  }, [progress, sleepEndOfSong]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (sleepMenuRef.current && !sleepMenuRef.current.contains(e.target as Node)) setSleepMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSleepOption = (minutes: number) => {
    setSleepMenuOpen(false);
    if (minutes === -1) { setSleepEndOfSong(true); setSleepSeconds(null); }
    else { setSleepEndOfSong(false); setSleepSeconds(minutes * 60); }
  };

  const cancelSleep = () => { setSleepSeconds(null); setSleepEndOfSong(false); if (sleepRef.current) clearInterval(sleepRef.current); };
  const formatSleep = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const effectiveVolume = isMuted ? 0 : volume;

  const elapsed = currentSong ? (() => {
    const sec = Math.floor(progress * currentSong.durationSec);
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  })() : "0:00";

  const currentLyric = currentSong ? getCurrentLyricLine(currentSong.genre, progress, currentSong.durationSec) : "";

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

      {/* Visualizer background (subtle) */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.35 }}>
        <AudioVisualizer height={88} bars={80} color={currentSong.color} mode="bars" />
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
          {/* Mini lyric */}
          {currentLyric && isPlaying && (
            <div style={{
              fontSize: "10px", color: `${currentSong.color}cc`,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              fontStyle: "italic", marginTop: "1px",
              animation: "fadeIn 0.6s ease",
            }}>
              🎤 {currentLyric}
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: "2px", flexShrink: 0 }}>
          <button onClick={e => { e.stopPropagation(); toggleLike(currentSong.id); }} style={{
            background: "none", border: "none", cursor: "pointer",
            color: isLiked(currentSong.id) ? "#ec4899" : "rgba(255,255,255,0.4)",
            transition: "color 0.2s, transform 0.15s", padding: "5px",
          }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = "scale(1.2)"}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = "scale(1)"}>
            <svg width="15" height="15" viewBox="0 0 24 24"
              fill={isLiked(currentSong.id) ? "#ec4899" : "none"}
              stroke="currentColor" strokeWidth="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
          <button onClick={e => { e.stopPropagation(); onShare(); }} style={{
            background: "none", border: "none", cursor: "pointer",
            color: "rgba(255,255,255,0.3)", transition: "color 0.2s", padding: "5px",
          }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.8)"}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.3)"}>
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
          <button onClick={toggleSmartDJ} title={smartDJActive ? "Smart DJ On — click to disable" : "Enable Smart DJ"} style={{
            background: smartDJActive ? "rgba(168,85,247,0.15)" : "none", border: "none", cursor: "pointer",
            color: smartDJActive ? "#a855f7" : "rgba(255,255,255,0.4)",
            padding: "4px 6px", borderRadius: "6px", transition: "all 0.2s",
            display: "flex", alignItems: "center", gap: "3px", fontSize: "10px", fontFamily: "inherit", fontWeight: "700",
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>
            {smartDJActive && <span>DJ</span>}
          </button>

          <button onClick={toggleShuffle} title="Shuffle" style={{
            background: "none", border: "none", cursor: "pointer",
            color: isShuffled ? "#a855f7" : "rgba(255,255,255,0.4)", transition: "color 0.2s", padding: "4px",
          }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
              <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/>
            </svg>
          </button>
          <button onClick={prev} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.7)", padding: "4px", transition: "transform 0.15s" }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = "scale(1.1)"}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = "scale(1)"}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>
          </button>
          <button onClick={() => toggle()} style={{
            width: "40px", height: "40px", borderRadius: "50%",
            background: "linear-gradient(135deg, #a855f7, #ec4899)",
            border: "none", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 16px rgba(168,85,247,0.4)", transition: "transform 0.15s",
          }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = "scale(1.08)"}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = "scale(1)"}>
            {isPlaying
              ? <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
              : <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
            }
          </button>
          <button onClick={next} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.7)", padding: "4px", transition: "transform 0.15s" }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = "scale(1.1)"}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = "scale(1)"}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>
          </button>
          <button onClick={cycleRepeat} title={`Repeat: ${repeatMode}`} style={{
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
          onClick={e => { const rect = (e.currentTarget as HTMLElement).getBoundingClientRect(); seek((e.clientX - rect.left) / rect.width); }}>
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
      <div style={{
        display: "flex", alignItems: "center", gap: "6px",
        flexShrink: 0, position: "relative", zIndex: 1,
      }} className="player-right-controls">
        {/* Karaoke */}
        <PlayerIconBtn onClick={onKaraoke} title="Karaoke" color="#a855f7">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 18.5a6 6 0 0 0 6-6v-4a6 6 0 0 0-12 0v4a6 6 0 0 0 6 6z"/>
            <path d="M19 10.5v2a7 7 0 0 1-14 0v-2"/>
            <line x1="12" y1="18.5" x2="12" y2="22"/><line x1="9" y1="22" x2="15" y2="22"/>
          </svg>
        </PlayerIconBtn>
        {/* EQ */}
        <PlayerIconBtn onClick={onEQ} title="Equalizer" color="#a855f7">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/>
            <line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/>
            <line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>
            <line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/>
            <line x1="17" y1="16" x2="23" y2="16"/>
          </svg>
        </PlayerIconBtn>
        {/* Queue */}
        <PlayerIconBtn onClick={onQueue} title="Queue" color="#a855f7">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
            <line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/>
            <line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
          </svg>
        </PlayerIconBtn>

        {/* Volume */}
        <button onClick={toggleMute} style={{ background:"none",border:"none",cursor:"pointer",color:"rgba(255,255,255,0.5)",transition:"color 0.2s",padding:"4px" }}
        onMouseEnter={e=>(e.currentTarget as HTMLElement).style.color="#fff"}
        onMouseLeave={e=>(e.currentTarget as HTMLElement).style.color="rgba(255,255,255,0.5)"}>
          <VolumeIcon muted={isMuted} level={volume}/>
        </button>
        <div style={{ width:"68px",height:"4px",borderRadius:"99px",background:"rgba(255,255,255,0.12)",cursor:"pointer" }}
        onClick={e=>{ const rect=(e.currentTarget as HTMLElement).getBoundingClientRect(); setVolume((e.clientX-rect.left)/rect.width); }}>
          <div style={{ width:`${effectiveVolume*100}%`,height:"100%",borderRadius:"99px",background:"linear-gradient(90deg,#a855f7,#ec4899)" }}/>
        </div>

        {/* Sleep timer */}
        <div ref={sleepMenuRef} style={{ position:"relative" }}>
          <button onClick={() => sleepSeconds!==null||sleepEndOfSong ? cancelSleep() : setSleepMenuOpen(v=>!v)}
            title={sleepSeconds!==null?`Sleep in ${formatSleep(sleepSeconds)} — click to cancel`:sleepEndOfSong?"Sleep at end of song — click to cancel":"Sleep timer"}
            style={{
              background:(sleepSeconds!==null||sleepEndOfSong)?"rgba(168,85,247,0.15)":"none",
              border:"none",cursor:"pointer",
              color:(sleepSeconds!==null||sleepEndOfSong)?"#a855f7":"rgba(255,255,255,0.4)",
              padding:"5px",borderRadius:"6px",transition:"all 0.2s",
              fontSize:sleepSeconds!==null?"9px":"inherit",fontFamily:"inherit",fontWeight:sleepSeconds!==null?"800":"inherit",
              minWidth:sleepSeconds!==null?"36px":"auto",
            }}>
            {sleepSeconds!==null?formatSleep(sleepSeconds):(
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
            )}
          </button>
          {sleepMenuOpen && (
            <div style={{ position:"absolute",bottom:"44px",right:0,background:"#1a1025",border:"1px solid rgba(168,85,247,0.3)",borderRadius:"12px",padding:"8px",minWidth:"148px",boxShadow:"0 20px 40px rgba(0,0,0,0.5)",zIndex:200 }}>
              <div style={{ fontSize:"10px",fontWeight:"700",letterSpacing:"1px",color:"rgba(255,255,255,0.3)",textTransform:"uppercase",padding:"4px 10px 8px" }}>Sleep Timer</div>
              {SLEEP_OPTIONS.map(opt=>(
                <button key={opt.minutes} onClick={()=>handleSleepOption(opt.minutes)} style={{ display:"block",width:"100%",padding:"8px 12px",borderRadius:"8px",background:"none",border:"none",cursor:"pointer",fontFamily:"inherit",color:"#fff",fontSize:"13px",fontWeight:"600",textAlign:"left",transition:"background 0.15s" }}
                onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background="rgba(168,85,247,0.15)"}
                onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background="none"}>{opt.label}</button>
              ))}
            </div>
          )}
        </div>

        {/* Expand */}
        <PlayerIconBtn onClick={onExpand} title="Expand player">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/>
            <line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>
          </svg>
        </PlayerIconBtn>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes slideUp { from { opacity:0; transform:translateX(-50%) translateY(8px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }
        @media (max-width: 700px) { .player-right-controls { display:none !important; } }
      `}</style>

      {/* Stream error toast (Bug 2) */}
      {streamError && (
        <div style={{
          position: "fixed",
          bottom: "100px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 9999,
          background: "rgba(20,20,28,0.96)",
          border: "1px solid rgba(239,68,68,0.35)",
          color: "#fff",
          fontSize: "13px",
          fontWeight: "500",
          padding: "10px 18px",
          borderRadius: "10px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          backdropFilter: "blur(12px)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
          animation: "slideUp 0.2s ease-out",
          whiteSpace: "nowrap",
          pointerEvents: "none",
        }}>
          <span style={{ color: "#ef4444", fontSize: "15px" }}>⚠</span>
          {streamError}
        </div>
      )}
    </div>
  );
}

function PlayerIconBtn({ onClick, title, children, color }: { onClick: () => void; title: string; children: React.ReactNode; color?: string }) {
  return (
    <button onClick={onClick} title={title} style={{
      background:"none",border:"none",cursor:"pointer",
      color:"rgba(255,255,255,0.38)",padding:"5px",borderRadius:"6px",transition:"all 0.2s",
      display:"flex",alignItems:"center",justifyContent:"center",
    }}
    onMouseEnter={e=>{ (e.currentTarget as HTMLElement).style.color=color||"#fff"; (e.currentTarget as HTMLElement).style.background="rgba(255,255,255,0.06)"; }}
    onMouseLeave={e=>{ (e.currentTarget as HTMLElement).style.color="rgba(255,255,255,0.38)"; (e.currentTarget as HTMLElement).style.background="none"; }}>
      {children}
    </button>
  );
}
