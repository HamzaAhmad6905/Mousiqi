interface AIFeaturesProps {
  onBrowse: () => void;
}

const AI_CARDS = [
  {
    title: "Mood Detection",
    desc: "Tells our AI how you feel — happy, focused, melancholic — and it crafts the perfect playlist in seconds.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="10"/><path d="M8 13s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>
      </svg>
    ),
    color: "#a855f7",
  },
  {
    title: "Smart Mix Engine",
    desc: "Analyzes tempo, key, and energy to create seamless DJ-style transitions between tracks in your queue.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
      </svg>
    ),
    color: "#ec4899",
  },
  {
    title: "Artist DNA",
    desc: "Discover hidden gems and deep cuts by mapping your favorite artists' musical DNA to find artists you've never heard.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>
      </svg>
    ),
    color: "#8b5cf6",
  },
  {
    title: "Context-Aware Radio",
    desc: "Knows if you're working out, studying, commuting, or sleeping — and adapts the music energy automatically.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M22 17H2a3 3 0 0 0 3-3V9a7 7 0 0 1 14 0v5a3 3 0 0 0 3 3zm-8.27 4a2 2 0 0 1-3.46 0"/>
      </svg>
    ),
    color: "#06b6d4",
  },
];

export default function AIFeatures({ onBrowse }: AIFeaturesProps) {
  return (
    <section style={{
      padding: "100px 0",
      background: "linear-gradient(180deg, #0d0814 0%, #110a1e 100%)",
      position: "relative", overflow: "hidden",
    }}>
      <div style={{ position: "absolute", top: "50%", right: "-200px", transform: "translateY(-50%)", width: "600px", height: "600px", background: "radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 5vw, 60px)", position: "relative" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "80px", alignItems: "center" }} className="ai-grid">
          {/* Left */}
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
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.transform = "scale(1.04)";
              (e.currentTarget as HTMLElement).style.boxShadow = "0 0 30px rgba(168,85,247,0.5)";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.transform = "scale(1)";
              (e.currentTarget as HTMLElement).style.boxShadow = "none";
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              Try AI Mood DJ
            </button>
          </div>

          {/* Right */}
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
                <div style={{ color: card.color, marginBottom: "12px" }}>{card.icon}</div>
                <div style={{ fontSize: "14px", fontWeight: "700", marginBottom: "8px" }}>{card.title}</div>
                <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", lineHeight: "1.6" }}>{card.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) { .ai-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </section>
  );
}
