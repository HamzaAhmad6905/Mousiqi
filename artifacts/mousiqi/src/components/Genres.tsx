const GENRES = [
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

export default function Genres() {
  return (
    <section style={{
      padding: "80px 0",
      background: "linear-gradient(180deg, #0a0a0f 0%, #0d0814 100%)",
    }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px, 5vw, 60px)" }}>
        <div style={{ marginBottom: "32px" }}>
          <div className="section-label">Browse</div>
          <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", fontWeight: "800", letterSpacing: "-0.5px" }}>
            Explore by genre
          </h2>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
          gap: "12px",
        }}>
          {GENRES.map((genre) => (
            <div key={genre.name} style={{
              aspectRatio: "1",
              borderRadius: "16px",
              background: `linear-gradient(135deg, ${genre.color}40, ${genre.color}18)`,
              border: `1px solid ${genre.color}30`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              cursor: "pointer",
              transition: "all 0.2s ease",
              position: "relative",
              overflow: "hidden",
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
              <span style={{
                fontSize: "13px",
                fontWeight: "700",
                color: "#fff",
              }}>{genre.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
