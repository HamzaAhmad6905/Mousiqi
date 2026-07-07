import { useState, useEffect } from "react";
import { PlayerProvider, usePlayer } from "./context/PlayerContext";
import { UserProvider, useUser as useUserCtx } from "./context/UserContext";
import type { Playlist } from "./context/UserContext";
import Sidebar from "./components/Sidebar";
import AuthModal from "./components/AuthModal";
import CreatePlaylistModal from "./components/CreatePlaylistModal";
import ExpandedPlayer from "./components/ExpandedPlayer";
import ShareModal from "./components/ShareModal";
import RequestSongModal from "./components/RequestSongModal";
import MusicPlayer from "./components/MusicPlayer";
import SearchOverlay from "./components/SearchOverlay";
import KaraokeOverlay from "./components/KaraokeOverlay";
import QueueDrawer from "./components/QueueDrawer";
import EQPanel from "./components/EQPanel";

// Pages
import Hero from "./components/Hero";
import HomepageRows from "./components/HomepageRows";
import FeaturedPlaylists from "./components/FeaturedPlaylists";
import Features from "./components/Features";
import Charts from "./components/Charts";
import AIFeatures from "./components/AIFeatures";
import Genres from "./components/Genres";
import Devices from "./components/Devices";
import Footer from "./components/Footer";
import BrowseSongs from "./pages/BrowseSongs";
import LibraryPage from "./pages/LibraryPage";
import ProfilePage from "./pages/ProfilePage";
import AIMoodPage from "./pages/AIMoodPage";
import PlaylistPage from "./pages/PlaylistPage";
import RisingStarsPage from "./pages/RisingStarsPage";
import AlbumsPage from "./pages/AlbumsPage";
import AdminPage from "./pages/AdminPage";

type Page = "home" | "browse" | "library" | "profile" | "ai-mood" | "playlist" | "rising-stars" | "albums" | "admin";
interface ShareTarget { title: string; artist?: string }

function AppContent() {
  const [page, setPage] = useState<Page>(() => {
    // Check if navigating directly to admin via URL hash
    return window.location.hash === "#admin" ? "admin" : "home";
  });
  const [activePlaylist, setActivePlaylist] = useState<Playlist | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("signup");
  const [createPlaylistOpen, setCreatePlaylistOpen] = useState(false);
  const [expandedOpen, setExpandedOpen] = useState(false);
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [karaokeOpen, setKaraokeOpen] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [eqOpen, setEqOpen] = useState(false);
  const [requestSongOpen, setRequestSongOpen] = useState(false);

  const { currentSong } = usePlayer();

  // Listen for hash changes (e.g. user types /#admin in address bar)
  useEffect(() => {
    function onHashChange() {
      if (window.location.hash === "#admin") setPage("admin");
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = (p: Page, data?: unknown) => {
    if (p === "playlist" && data) setActivePlaylist(data as Playlist);
    setPage(p);
    setSidebarOpen(false);
    // Clear admin hash when navigating away
    if (p !== "admin" && window.location.hash === "#admin") {
      history.pushState("", document.title, window.location.pathname + window.location.search);
    }
  };

  const openShare = (title: string, artist?: string) => setShareTarget({ title, artist });
  const sidebarWidth = sidebarCollapsed ? "60px" : "240px";

  // Only one right-panel open at a time
  const openQueue = () => { setEqOpen(false); setQueueOpen(v => !v); };
  const openEQ = () => { setQueueOpen(false); setEqOpen(v => !v); };

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: page === "admin" ? "1fr" : `${sidebarWidth} 1fr`,
      gridTemplateRows: page === "admin" ? "1fr" : "1fr 88px",
      height: "100vh",
      background: "#0a0a0f",
      color: "#fff",
      fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
      overflow: "hidden",
      transition: "grid-template-columns 0.25s ease",
    }} className="app-layout">

      {/* Admin page — full-screen, no sidebar/player */}
      {page === "admin" && (
        <div style={{ overflowY: "auto" }}>
          <div style={{
            padding: "16px 24px",
            background: "rgba(10,10,15,0.95)", backdropFilter: "blur(20px)",
            borderBottom: "1px solid rgba(255,255,255,0.05)",
            display: "flex", alignItems: "center", gap: "12px",
          }}>
            <button onClick={() => navigate("home")} style={{
              background: "none", border: "none", cursor: "pointer",
              color: "rgba(255,255,255,0.5)", display: "flex", alignItems: "center", gap: "6px",
              fontFamily: "inherit", fontSize: "13px", transition: "color 0.2s",
            }}
            onMouseEnter={e => (e.currentTarget.style.color = "#fff")}
            onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.5)")}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
              Back to Mousiqi
            </button>
          </div>
          <AdminPage />
        </div>
      )}

      {/* Regular app layout */}
      {page !== "admin" && (
        <>
          {/* Sidebar */}
          <div style={{ gridRow: "1", gridColumn: "1", overflow: "hidden", display: "flex", flexDirection: "column" }} className="app-sidebar">
            <Sidebar
              currentPage={page}
              onNavigate={navigate}
              onCreatePlaylist={() => setCreatePlaylistOpen(true)}
              onSearch={() => setSearchOpen(true)}
              collapsed={sidebarCollapsed}
              onToggle={() => setSidebarCollapsed(v => !v)}
            />
          </div>

          {/* Main */}
          <div style={{ gridRow: "1", gridColumn: "2", overflowY: "auto", overflowX: "hidden", display: "flex", flexDirection: "column", position: "relative" }} className="app-main main-scroll">
            {/* Dynamic ambient from current song color */}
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
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <button onClick={() => setSidebarOpen(v => !v)} className="sidebar-toggle" style={{
                  background: "none", border: "none", cursor: "pointer",
                  color: "rgba(255,255,255,0.6)", display: "none", padding: "4px",
                }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>
                </button>
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", fontWeight: "600" }}>
                  {page === "home" && "Home"}{page === "browse" && "Browse Songs"}
                  {page === "library" && "Your Library"}{page === "profile" && "My Profile"}
                  {page === "ai-mood" && "AI Mood DJ"}{page === "playlist" && activePlaylist?.name}
                  {page === "rising-stars" && "⭐ Rising Stars"}{page === "albums" && "💿 Albums"}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <button onClick={() => setSearchOpen(true)} style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "99px", padding: "8px 16px",
                  color: "rgba(255,255,255,0.5)", cursor: "pointer", fontFamily: "inherit", fontSize: "13px", transition: "all 0.2s",
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.12)"; (e.currentTarget as HTMLElement).style.color = "#fff"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.5)"; }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                  </svg>
                  Search
                </button>
                <button onClick={() => setRequestSongOpen(true)} style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  background: "rgba(168,85,247,0.12)", border: "1px solid rgba(168,85,247,0.25)",
                  borderRadius: "99px", padding: "8px 16px",
                  color: "#c084fc", cursor: "pointer", fontFamily: "inherit", fontSize: "13px", fontWeight: "600", transition: "all 0.2s",
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.22)"; (e.currentTarget as HTMLElement).style.color = "#d8b4fe"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.12)"; (e.currentTarget as HTMLElement).style.color = "#c084fc"; }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>
                  Request Song
                </button>
                <UserTopBar onSignIn={() => { setAuthMode("login"); setAuthOpen(true); }} onSignUp={() => { setAuthMode("signup"); setAuthOpen(true); }} />
              </div>
            </div>

            {/* Page content */}
            <div style={{ flex: 1, position: "relative", zIndex: 1 }}>
              {page === "home" && (
                <>
                  <Hero onBrowse={() => navigate("browse")} />
                  <HomepageRows />
                  <FeaturedPlaylists />
                  <Genres />
                  <Features />
                  <Charts />
                  <AIFeatures onBrowse={() => navigate("ai-mood")} />
                  <Devices />
                  <Footer onBrowse={() => navigate("browse")} />
                </>
              )}
              {page === "browse" && <BrowseSongs onBack={() => navigate("home")} />}
              {page === "library" && <LibraryPage onOpenPlaylist={(pl) => navigate("playlist", pl)} onCreatePlaylist={() => setCreatePlaylistOpen(true)} />}
              {page === "profile" && <ProfilePage />}
              {page === "ai-mood" && <AIMoodPage />}
              {page === "rising-stars" && <RisingStarsPage />}
              {page === "albums" && <AlbumsPage />}
              {page === "playlist" && activePlaylist && <PlaylistPage playlist={activePlaylist} onBack={() => navigate("library")} onShare={(title) => openShare(title)} />}
            </div>
          </div>

          {/* Music Player */}
          <MusicPlayer
            onExpand={() => setExpandedOpen(true)}
            onShare={() => openShare(currentSong?.title ?? "song", currentSong?.artist)}
            onKaraoke={() => setKaraokeOpen(true)}
            onQueue={openQueue}
            onEQ={openEQ}
          />

          {/* Overlays */}
          {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
          {authOpen && <AuthModal onClose={() => setAuthOpen(false)} initialMode={authMode} />}
          {createPlaylistOpen && <CreatePlaylistModal onClose={() => setCreatePlaylistOpen(false)} />}
          {expandedOpen && <ExpandedPlayer onClose={() => setExpandedOpen(false)} onShare={() => { setExpandedOpen(false); openShare(currentSong?.title ?? "song", currentSong?.artist); }} />}
          {karaokeOpen && <KaraokeOverlay onClose={() => setKaraokeOpen(false)} />}
          {queueOpen && <QueueDrawer onClose={() => setQueueOpen(false)} />}
          {eqOpen && <EQPanel onClose={() => setEqOpen(false)} />}
          {shareTarget && <ShareModal title={shareTarget.title} artist={shareTarget.artist} onClose={() => setShareTarget(null)} />}
          {requestSongOpen && <RequestSongModal onClose={() => setRequestSongOpen(false)} />}

          {/* Mobile sidebar overlay */}
          {sidebarOpen && (
            <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.7)" }} onClick={() => setSidebarOpen(false)}>
              <div style={{ width: "280px", height: "100%", background: "#0a0a0f" }} onClick={e => e.stopPropagation()}>
                <Sidebar currentPage={page} onNavigate={navigate} onCreatePlaylist={() => { setCreatePlaylistOpen(true); setSidebarOpen(false); }} onSearch={() => { setSearchOpen(true); setSidebarOpen(false); }} collapsed={false} onToggle={() => setSidebarOpen(false)} />
              </div>
            </div>
          )}
        </>
      )}

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0f; color: #fff; }
        .main-scroll::-webkit-scrollbar { width: 6px; }
        .main-scroll::-webkit-scrollbar-track { background: transparent; }
        .main-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 99px; }
        .btn-primary { display:inline-flex;align-items:center;gap:8px;background:linear-gradient(135deg,#a855f7,#ec4899);color:#fff;border:none;border-radius:99px;font-family:inherit;font-weight:700;cursor:pointer;transition:transform 0.2s,box-shadow 0.2s; }
        .btn-primary:hover { transform:scale(1.03);box-shadow:0 0 24px rgba(168,85,247,0.5); }
        .btn-outline { display:inline-flex;align-items:center;gap:8px;background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,0.3);border-radius:99px;font-family:inherit;font-weight:600;cursor:pointer;transition:border-color 0.2s,background 0.2s; }
        .btn-outline:hover { border-color:rgba(255,255,255,0.7);background:rgba(255,255,255,0.06); }
        .section-label { display:inline-flex;align-items:center;gap:8px;background:rgba(168,85,247,0.12);border:1px solid rgba(168,85,247,0.3);border-radius:99px;padding:6px 16px;margin-bottom:16px;font-size:12px;font-weight:700;color:#c084fc;letter-spacing:1px;text-transform:uppercase; }
        .section-title { font-size:clamp(1.8rem,3.5vw,2.8rem);font-weight:900;letter-spacing:-1px;line-height:1.1; }
        .section-subtitle { font-size:15px;color:rgba(255,255,255,0.55);line-height:1.7;max-width:520px; }
        @media (max-width:768px) { .app-layout { grid-template-columns:1fr !important; } .app-sidebar { display:none !important; } .sidebar-toggle { display:flex !important; } }
        @keyframes fadeInUp { from { opacity:0;transform:translateY(20px); } to { opacity:1;transform:translateY(0); } }
        @keyframes float { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-12px); } }
        @keyframes pulse-glow { 0%,100% { box-shadow:0 0 20px rgba(168,85,247,0.3); } 50% { box-shadow:0 0 40px rgba(168,85,247,0.7); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
      `}</style>
    </div>
  );
}

function UserTopBar({ onSignIn, onSignUp }: { onSignIn: () => void; onSignUp: () => void }) {
  const { isLoggedIn, user, logout } = useUserCtx();
  if (isLoggedIn && user) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: `linear-gradient(135deg, ${user.avatarColor}, ${user.avatarColor}88)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "800" }}>{user.initials}</div>
        <span style={{ fontSize: "13px", fontWeight: "600", color: "rgba(255,255,255,0.8)" }}>{user.name.split(" ")[0]}</span>
        <button onClick={logout} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.35)", fontSize: "12px", fontFamily: "inherit", transition: "color 0.2s" }}
        onMouseEnter={e => (e.currentTarget.style.color = "rgba(255,255,255,0.7)")}
        onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.35)")}>Sign out</button>
      </div>
    );
  }
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <button onClick={onSignIn} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.7)", fontSize: "13px", fontWeight: "600", fontFamily: "inherit", transition: "color 0.2s" }}
      onMouseEnter={e => (e.currentTarget.style.color = "#fff")}
      onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.7)")}>Sign in</button>
      <button onClick={onSignUp} style={{ background: "linear-gradient(135deg,#a855f7,#ec4899)", color: "#fff", border: "none", borderRadius: "99px", padding: "8px 18px", cursor: "pointer", fontSize: "13px", fontWeight: "700", fontFamily: "inherit" }}>Sign up free</button>
    </div>
  );
}

export default function App() {
  return (
    <UserProvider>
      <PlayerProvider>
        <AppContent />
      </PlayerProvider>
    </UserProvider>
  );
}
