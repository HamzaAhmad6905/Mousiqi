const DEVICES = [
  {
    name: "iPhone & Android",
    desc: "Full-featured app with offline downloads, AI DJ, and Siri/Google integration.",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/>
        <line x1="12" y1="18" x2="12.01" y2="18" strokeWidth="2"/>
      </svg>
    ),
    color: "#a855f7",
  },
  {
    name: "Mac & Windows",
    desc: "Native desktop app with system-level integrations, keyboard shortcuts, and multi-window.",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
        <line x1="8" y1="21" x2="16" y2="21"/>
        <line x1="12" y1="17" x2="12" y2="21"/>
      </svg>
    ),
    color: "#ec4899",
  },
  {
    name: "Smart TV",
    desc: "Stream on Apple TV, Android TV, Chromecast, Amazon Fire TV, and Samsung Smart TVs.",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="7" width="20" height="15" rx="2" ry="2"/>
        <polyline points="17 2 12 7 7 2"/>
      </svg>
    ),
    color: "#8b5cf6",
  },
  {
    name: "Game Consoles",
    desc: "Available on PlayStation 4/5 and Xbox. Game Mode adjusts volume to your gameplay.",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <line x1="6" y1="12" x2="10" y2="12"/>
        <line x1="8" y1="10" x2="8" y2="14"/>
        <circle cx="15" cy="12" r="1.5" fill="currentColor" stroke="none"/>
        <circle cx="18" cy="10" r="1.5" fill="currentColor" stroke="none"/>
        <path d="M6 20h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z"/>
      </svg>
    ),
    color: "#06b6d4",
  },
  {
    name: "Smart Speakers",
    desc: "Works with Amazon Alexa, Google Home, Sonos, HomePod, and 100+ speaker brands.",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M3 18v-6a9 9 0 0 1 18 0v6"/>
        <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/>
        <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
      </svg>
    ),
    color: "#f59e0b",
  },
  {
    name: "Web Browser",
    desc: "No installation needed. Stream directly from any modern browser with full feature support.",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="10"/>
        <line x1="2" y1="12" x2="22" y2="12"/>
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
      </svg>
    ),
    color: "#10b981",
  },
];

export default function Devices() {
  return (
    <section style={{
      padding: "100px 0",
      background: "linear-gradient(180deg, #0a0a0f 0%, #0d0814 100%)",
    }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 5vw, 60px)" }}>
        <div style={{ textAlign: "center", marginBottom: "60px" }}>
          <div className="section-label" style={{ display: "flex", justifyContent: "center" }}>Everywhere</div>
          <h2 className="section-title" style={{ marginBottom: "16px" }}>
            Music on every{" "}
            <span style={{
              background: "linear-gradient(135deg, #a855f7, #ec4899)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>screen</span>
          </h2>
          <p className="section-subtitle" style={{ margin: "0 auto" }}>
            Mousiqi works on over 2,000 devices. Pick up where you left off, on any of them.
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "16px",
        }}>
          {DEVICES.map((device, i) => (
            <div key={i} style={{
              display: "flex",
              gap: "18px",
              alignItems: "flex-start",
              padding: "24px",
              background: "rgba(22,22,31,0.7)",
              borderRadius: "18px",
              border: "1px solid rgba(255,255,255,0.05)",
              transition: "all 0.2s ease",
              cursor: "default",
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.borderColor = `${device.color}40`;
              el.style.background = `rgba(22,22,31,0.95)`;
              el.style.transform = "translateY(-3px)";
              el.style.boxShadow = `0 12px 30px rgba(0,0,0,0.4)`;
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.borderColor = "rgba(255,255,255,0.05)";
              el.style.background = "rgba(22,22,31,0.7)";
              el.style.transform = "translateY(0)";
              el.style.boxShadow = "none";
            }}>
              <div style={{
                width: "60px",
                height: "60px",
                borderRadius: "16px",
                background: `${device.color}18`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: device.color,
                flexShrink: 0,
              }}>
                {device.icon}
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
