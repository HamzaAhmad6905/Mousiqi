import logo from "@assets/ChatGPT_Image_Jun_9,_2026,_03_56_43_AM_1781535507229.png";
import { useUser } from "../context/UserContext";
import { usePlayer } from "../context/PlayerContext";
import { useState } from "react";

type Page = "home" | "browse" | "library" | "profile" | "ai-mood" | "playlist" | "rising-stars" | "albums";

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page, data?: unknown) => void;
  onCreatePlaylist: () => void;
  onSearch: () => void;
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ currentPage, onNavigate, onCreatePlaylist, onSearch, collapsed, onToggle }: SidebarProps) {
  const { playlists } = useUser();
  const { currentSong } = usePlayer();
  const [libraryOpen, setLibraryOpen] = useState(true);

  const navItems = [
    {
      id: "home" as Page,
      label: "Home",
      icon: (active: boolean) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
      ),
    },
    {
      id: "browse" as Page,
      label: "Browse",
      icon: (_active: boolean) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
      ),
      onClick: onSearch,
    },
    {
      id: "rising-stars" as Page,
      label: "Rising Stars",
      badge: "⭐",
      icon: (_active: boolean) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      ),
      starColor: "#f59e0b",
    },
    {
      id: "albums" as Page,
      label: "Albums",
      icon: (_active: boolean) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/>
        </svg>
      ),
    },
    {
      id: "ai-mood" as Page,
      label: "AI DJ",
      icon: (_active: boolean) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
        </svg>
      ),
      gradient: true,
    },
    {
      id: "library" as Page,
      label: "Library",
      icon: (active: boolean) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
        </svg>
      ),
    },
    {
      id: "profile" as Page,
      label: "Profile",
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
        {/* Logo icon */}
        <div style={{ padding: "18px 0 10px" }}>
          <button onClick={() => onNavigate("home")} style={{ background: "none", border: "none", cursor: "pointer" }}>
            <img src={logo} alt="Mousiqi" style={{ height: "40px", width: "40px", objectFit: "contain" }} />
          </button>
        </div>

        {/* Toggle expand */}
        <button onClick={onToggle} title="Expand sidebar" style={{
          width: "32px", height: "32px", borderRadius: "8px",
          background: "rgba(255,255,255,0.06)", border: "none", cursor: "pointer",
          color: "rgba(255,255,255,0.5)", display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: "8px", transition: "all 0.15s",
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.2)"; (e.currentTarget as HTMLElement).style.color = "#a855f7"; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.5)"; }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
        </button>

        <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", width: "40px", marginBottom: "8px" }} />

        {/* Icon nav */}
        <nav style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", width: "100%" }}>
          {navItems.map(item => {
            const active = currentPage === item.id;
            return (
              <button key={item.id}
                onClick={() => item.onClick ? item.onClick() : onNavigate(item.id)}
                title={item.label}
                style={{
                  width: "42px", height: "42px", borderRadius: "10px",
                  background: active ? "rgba(168,85,247,0.2)" : "none",
                  border: "none", cursor: "pointer",
                  color: active ? "#a855f7" : (item.gradient ? "#a855f7" : "rgba(255,255,255,0.55)"),
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.15s",
                }}
                onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)"; }}
                onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "none"; }}>
                {item.icon(active)}
              </button>
            );
          })}
        </nav>

        <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", width: "40px", margin: "10px 0" }} />

        {/* Create playlist */}
        <button onClick={onCreatePlaylist} title="Create playlist" style={{
          width: "42px", height: "42px", borderRadius: "10px",
          background: "none", border: "none", cursor: "pointer",
          color: "rgba(255,255,255,0.4)", display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.15s",
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)"; (e.currentTarget as HTMLElement).style.color = "#fff"; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "none"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.4)"; }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13H13v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
        </button>

        {/* Now playing dot */}
        {currentSong && (
          <div style={{ marginTop: "auto", marginBottom: "12px" }}>
            <div style={{
              width: "8px", height: "8px", borderRadius: "50%",
              background: "#a855f7", boxShadow: "0 0 8px #a855f7",
              animation: "pulse-dot 1.5s ease-in-out infinite",
            }} />
          </div>
        )}

        <style>{`
          @keyframes pulse-dot { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:0.6; transform:scale(1.3); } }
        `}</style>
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
          <img src={logo} alt="Mousiqi" style={{ height: "44px", width: "44px", objectFit: "contain" }} />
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
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.12)"; (e.currentTarget as HTMLElement).style.color = "#fff"; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.4)"; }}>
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
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.09)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.7)"; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.4)"; }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          Search music…
        </button>
      </div>

      {/* Main nav */}
      <nav style={{ padding: "4px 8px", flexShrink: 0 }}>
        {navItems.filter(n => n.id !== "browse").map(item => {
          const active = currentPage === item.id;
          const isRising = item.id === "rising-stars";
          const itemColor = isRising ? "#f59e0b" : item.gradient ? "#a855f7" : undefined;
          return (
            <button key={item.id} onClick={() => onNavigate(item.id)} style={{
              display: "flex", alignItems: "center", gap: "12px",
              width: "100%", padding: "10px 12px", borderRadius: "8px",
              background: active ? (isRising ? "rgba(245,158,11,0.15)" : "rgba(168,85,247,0.15)") : "none",
              border: "none", cursor: "pointer", fontFamily: "inherit",
              color: active ? (itemColor ?? "#a855f7") : "rgba(255,255,255,0.65)",
              fontSize: "14px", fontWeight: active ? "700" : "600",
              transition: "all 0.15s ease", textAlign: "left",
            }}
            onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; }}
            onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "none"; }}>
              <span style={{ color: !active && itemColor ? itemColor : "currentColor", flexShrink: 0 }}>
                {item.icon(active)}
              </span>
              <span style={!active && item.gradient ? {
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
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style={{ transform: libraryOpen ? "rotate(0deg)" : "rotate(-90deg)", transition: "transform 0.2s" }}>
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
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.3)"; (e.currentTarget as HTMLElement).style.color = "#fff"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.6)"; }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13H13v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
            </button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "0 8px 8px" }} className="sidebar-scroll">
          {libraryOpen && (
            <>
              {playlists.length === 0 ? (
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
              ) : (
                playlists.map(pl => (
                  <button key={pl.id} onClick={() => onNavigate("playlist", pl)} style={{
                    display: "flex", alignItems: "center", gap: "10px",
                    width: "100%", padding: "8px 12px", borderRadius: "8px",
                    background: "none", border: "none", cursor: "pointer",
                    fontFamily: "inherit", textAlign: "left", transition: "background 0.15s",
                  }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "none"}>
                    <div style={{
                      width: "36px", height: "36px", borderRadius: "6px",
                      background: `linear-gradient(135deg, ${pl.coverColor}, ${pl.coverColor}88)`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "16px", flexShrink: 0,
                    }}>{pl.coverEmoji}</div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "13px", fontWeight: "600", color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pl.name}</div>
                      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>{pl.songs.length} songs</div>
                    </div>
                  </button>
                ))
              )}
            </>
          )}
        </div>
      </div>

      {/* Now playing mini */}
      {currentSong && (
        <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{
              width: "36px", height: "36px", borderRadius: "6px",
              background: `linear-gradient(135deg, ${currentSong.color}, ${currentSong.color}66)`,
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              <div style={{ display: "flex", gap: "2px", alignItems: "flex-end", height: "16px" }}>
                {[1, 2, 3].map(k => (
                  <div key={k} style={{
                    width: "3px", borderRadius: "2px", background: "#a855f7",
                    animation: `soundwave ${0.5 + k * 0.12}s ease-in-out infinite alternate`,
                  }} />
                ))}
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: "12px", fontWeight: "600", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{currentSong.title}</div>
              <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{currentSong.artist}</div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .sidebar-scroll::-webkit-scrollbar { width: 4px; }
        .sidebar-scroll::-webkit-scrollbar-track { background: transparent; }
        .sidebar-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 99px; }
        @keyframes soundwave { 0%, 100% { height: 4px; } 50% { height: 14px; } }
      `}</style>
    </aside>
  );
}
