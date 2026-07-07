import { useState, useEffect } from "react";
import logo from "@assets/ChatGPT_Image_Jun_9,_2026,_03_56_43_AM_1781535507229.png";

interface NavbarProps {
  onSearch: () => void;
  onBrowse: () => void;
  currentView: "home" | "browse";
}

export default function Navbar({ onSearch, onBrowse, currentView }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { label: "Discover", action: () => { onBrowse(); setMenuOpen(false); } },
    { label: "Artists", action: () => { document.getElementById("charts")?.scrollIntoView({ behavior: "smooth" }); setMenuOpen(false); } },
    { label: "Charts", action: () => { document.getElementById("charts")?.scrollIntoView({ behavior: "smooth" }); setMenuOpen(false); } },
    { label: "Features", action: () => { document.getElementById("features")?.scrollIntoView({ behavior: "smooth" }); setMenuOpen(false); } },
  ];

  return (
    <nav style={{
      position: "fixed",
      top: 0, left: 0, right: 0,
      zIndex: 1000,
      height: "72px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 clamp(16px, 4vw, 48px)",
      background: scrolled ? "rgba(10,10,15,0.95)" : "transparent",
      backdropFilter: scrolled ? "blur(20px)" : "none",
      borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "none",
      transition: "all 0.3s ease",
      gap: "12px",
    }}>
      {/* Logo */}
      <button onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{
        display: "flex", alignItems: "center", gap: "10px",
        background: "none", border: "none", cursor: "pointer", flexShrink: 0,
      }}>
        <img src={logo} alt="Mousiqi" style={{ height: "40px", width: "40px", objectFit: "contain" }} />
        <span style={{
          fontSize: "20px", fontWeight: "800", letterSpacing: "-0.5px",
          background: "linear-gradient(135deg, #a855f7, #ec4899)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
        }}>Mousiqi</span>
      </button>

      {/* Desktop Nav — centered flex, not absolutely positioned */}
      <div style={{
        display: "flex", alignItems: "center", gap: "2px", flex: 1, justifyContent: "center",
      }} className="desktop-nav">
        {navLinks.map(item => (
          <button key={item.label} onClick={item.action} style={{
            color: "rgba(255,255,255,0.7)", fontSize: "14px", fontWeight: "600",
            padding: "8px 14px", borderRadius: "99px", cursor: "pointer",
            background: "none", border: "none", fontFamily: "inherit",
            transition: "all 0.2s ease", whiteSpace: "nowrap",
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.color = "#fff";
            (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)";
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.7)";
            (e.currentTarget as HTMLElement).style.background = "transparent";
          }}>
            {item.label}
          </button>
        ))}
      </div>

      {/* Right controls */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
        {/* Search button */}
        <button onClick={onSearch} style={{
          width: "36px", height: "36px", borderRadius: "50%",
          background: "rgba(255,255,255,0.07)",
          border: "1px solid rgba(255,255,255,0.1)",
          cursor: "pointer", color: "rgba(255,255,255,0.7)",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.2s",
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.2)";
          (e.currentTarget as HTMLElement).style.color = "#fff";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)";
          (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.7)";
        }}
        title="Search songs">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
        </button>

        <button onClick={onBrowse} style={{
          color: currentView === "browse" ? "#a855f7" : "rgba(255,255,255,0.7)",
          fontSize: "14px", fontWeight: "700",
          padding: "8px 14px", borderRadius: "99px",
          background: currentView === "browse" ? "rgba(168,85,247,0.1)" : "none",
          border: "none", fontFamily: "inherit", cursor: "pointer",
          transition: "all 0.2s", whiteSpace: "nowrap",
        }} className="desktop-only">
          All Songs
        </button>

        <button style={{
          color: "rgba(255,255,255,0.75)", fontSize: "14px", fontWeight: "700",
          padding: "8px 14px", borderRadius: "99px",
          background: "none", border: "none", cursor: "pointer", fontFamily: "inherit",
          transition: "color 0.2s", whiteSpace: "nowrap",
        }}
        onMouseEnter={e => (e.currentTarget.style.color = "#fff")}
        onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.75)")}
        className="desktop-only">
          Sign in
        </button>

        <button style={{
          background: "linear-gradient(135deg, #a855f7, #ec4899)",
          color: "#fff", fontSize: "14px", fontWeight: "700",
          padding: "10px 20px", borderRadius: "99px",
          border: "none", cursor: "pointer", fontFamily: "inherit",
          transition: "transform 0.2s, box-shadow 0.2s", whiteSpace: "nowrap",
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.transform = "scale(1.04)";
          (e.currentTarget as HTMLElement).style.boxShadow = "0 0 20px rgba(168,85,247,0.5)";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.transform = "scale(1)";
          (e.currentTarget as HTMLElement).style.boxShadow = "none";
        }}>
          Sign up free
        </button>

        {/* Mobile menu button */}
        <button onClick={() => setMenuOpen(!menuOpen)} style={{
          display: "none", background: "none", border: "none",
          color: "#fff", cursor: "pointer", padding: "6px",
        }} className="mobile-menu-btn">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            {menuOpen ? (
              <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>
            ) : (
              <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>
            )}
          </svg>
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div style={{
          position: "absolute", top: "72px", left: 0, right: 0,
          background: "rgba(10,10,15,0.98)", backdropFilter: "blur(20px)",
          padding: "16px", display: "flex", flexDirection: "column", gap: "4px",
          borderBottom: "1px solid rgba(255,255,255,0.08)", zIndex: 999,
        }}>
          <button onClick={onSearch} style={{
            color: "rgba(255,255,255,0.8)", fontSize: "15px", fontWeight: "600",
            padding: "14px 16px", borderRadius: "8px",
            background: "none", border: "none", cursor: "pointer",
            fontFamily: "inherit", textAlign: "left",
            display: "flex", alignItems: "center", gap: "10px",
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            Search Songs
          </button>
          <button onClick={() => { onBrowse(); setMenuOpen(false); }} style={{
            color: "rgba(255,255,255,0.8)", fontSize: "15px", fontWeight: "600",
            padding: "14px 16px", borderRadius: "8px",
            background: "none", border: "none", cursor: "pointer",
            fontFamily: "inherit", textAlign: "left",
          }}>All Songs</button>
          {navLinks.map(item => (
            <button key={item.label} onClick={item.action} style={{
              color: "rgba(255,255,255,0.8)", fontSize: "15px", fontWeight: "600",
              padding: "14px 16px", borderRadius: "8px", textAlign: "left",
              background: "none", border: "none", cursor: "pointer", fontFamily: "inherit",
            }}>{item.label}</button>
          ))}
          <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
            <button style={{
              flex: 1, color: "#fff", fontSize: "14px", fontWeight: "700",
              padding: "12px", border: "2px solid rgba(255,255,255,0.3)",
              borderRadius: "99px", background: "none", cursor: "pointer", fontFamily: "inherit",
            }}>Sign in</button>
            <button style={{
              flex: 1, background: "linear-gradient(135deg, #a855f7, #ec4899)",
              color: "#fff", fontSize: "14px", fontWeight: "700",
              padding: "12px", borderRadius: "99px", border: "none",
              cursor: "pointer", fontFamily: "inherit",
            }}>Sign up free</button>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .desktop-only { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
        @media (max-width: 900px) {
          .desktop-nav { gap: 0 !important; }
          .desktop-nav button { padding: 6px 10px !important; font-size: 13px !important; }
        }
      `}</style>
    </nav>
  );
}
