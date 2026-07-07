const FEATURES = [
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 19V6l12-3v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>,
    title: "Rising Stars Stage",
    desc: "Discover emerging artists before they blow up. Curated new talent across every genre — your next favorite artist is here.",
    color: "#a855f7",
  },
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>,
    title: "AI-Powered DJ",
    desc: "Tell our AI your mood and it crafts the perfect playlist in seconds. Smarter recommendations that actually understand you.",
    color: "#ec4899",
  },
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>,
    title: "Hi-Fi Lossless Audio",
    desc: "24-bit, 192kHz studio-quality audio. Hear every detail exactly as the artist recorded it.",
    color: "#8b5cf6",
  },
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
    title: "Real-time Lyrics",
    desc: "Sync perfectly with every word. Karaoke mode, translation support, and lyrics in 12 languages.",
    color: "#f59e0b",
  },
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="7" width="20" height="15" rx="2" ry="2"/><polyline points="17,2 12,7 7,2"/></svg>,
    title: "Offline Downloads",
    desc: "Download up to 10,000 songs for offline listening. Your music travels with you, even without internet.",
    color: "#06b6d4",
  },
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>,
    title: "Social & Group Sessions",
    desc: "Listen together with friends in real-time. Share playlists, see what they're playing, and vibe together.",
    color: "#10b981",
  },
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    title: "Artist Backstage",
    desc: "Exclusive behind-the-scenes content, early releases, live sessions, and direct artist messages.",
    color: "#d946ef",
  },
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    title: "Privacy & No Ads",
    desc: "Premium users enjoy zero ads, private listening history, and full control over your data.",
    color: "#ef4444",
  },
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>,
    title: "Multi-Device Sync",
    desc: "Seamlessly pick up on any device. Switch from phone to laptop to TV without missing a beat.",
    color: "#3b82f6",
  },
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M22 17H2a3 3 0 0 0 3-3V9a7 7 0 0 1 14 0v5a3 3 0 0 0 3 3zm-8.27 4a2 2 0 0 1-3.46 0"/></svg>,
    title: "Concert & Event Alerts",
    desc: "Get notified when your favorite artists announce tours near you. Never miss a live show again.",
    color: "#f97316",
  },
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,
    title: "Smart Playlists",
    desc: "Auto-updating playlists based on your mood, activity, time of day, and listening history.",
    color: "#84cc16",
  },
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    title: "Cross-Platform",
    desc: "Available on iOS, Android, Mac, Windows, Web, Smart TVs, gaming consoles, and 2000+ smart devices.",
    color: "#6366f1",
  },
];

export default function Features() {
  return (
    <section id="features" style={{
      padding: "100px 0",
      background: "linear-gradient(180deg, #0d0814 0%, #0a0a0f 100%)",
      position: "relative",
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        transform: "translate(-50%, -50%)",
        width: "800px", height: "800px",
        background: "radial-gradient(circle, rgba(168,85,247,0.05) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 5vw, 60px)", position: "relative" }}>
        <div style={{ textAlign: "center", marginBottom: "64px" }}>
          <div className="section-label" style={{ display: "flex", justifyContent: "center" }}>Why Mousiqi</div>
          <h2 className="section-title" style={{ marginBottom: "16px" }}>
            Music, but{" "}
            <span style={{
              background: "linear-gradient(135deg, #a855f7, #ec4899)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
            }}>reimagined</span>
          </h2>
          <p className="section-subtitle" style={{ margin: "0 auto" }}>
            Every feature built to bring you closer to the music you love — features Spotify doesn't have.
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "16px",
        }}>
          {FEATURES.map((feat, i) => (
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
              <div style={{
                position: "absolute", top: 0, left: 0, width: "100px", height: "100px",
                background: `radial-gradient(circle at top left, ${feat.color}14 0%, transparent 70%)`,
                pointerEvents: "none",
              }} />
              <div style={{
                width: "52px", height: "52px", borderRadius: "14px",
                background: `${feat.color}18`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: feat.color, marginBottom: "18px",
              }}>
                {feat.icon}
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
