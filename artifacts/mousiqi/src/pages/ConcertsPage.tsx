import { useState, useEffect } from "react";

interface ConcertEvent {
  id: number;
  artist: string;
  artistEmoji: string;
  artistColor: string;
  tour: string;
  venue: string;
  city: string;
  country: string;
  date: string;
  time: string;
  price: string;
  category: "pop" | "hiphop" | "rock" | "electronic" | "latin" | "rb" | "indie" | "kpop";
  ticketsLeft: number;
  hot: boolean;
}

const ALL_EVENTS: ConcertEvent[] = [
  { id: 1, artist: "Taylor Swift", artistEmoji: "🌟", artistColor: "#ec4899", tour: "The Eras Tour", venue: "SoFi Stadium", city: "Los Angeles", country: "USA", date: "2025-08-15", time: "7:00 PM", price: "$150–$500", category: "pop", ticketsLeft: 212, hot: true },
  { id: 2, artist: "Beyoncé", artistEmoji: "👑", artistColor: "#f59e0b", tour: "Renaissance World Tour", venue: "Madison Square Garden", city: "New York", country: "USA", date: "2025-09-02", time: "8:00 PM", price: "$120–$450", category: "rb", ticketsLeft: 56, hot: true },
  { id: 3, artist: "The Weeknd", artistEmoji: "🌙", artistColor: "#a855f7", tour: "After Hours Til Dawn", venue: "O2 Arena", city: "London", country: "UK", date: "2025-09-18", time: "7:30 PM", price: "£80–£300", category: "rb", ticketsLeft: 340, hot: false },
  { id: 4, artist: "Kendrick Lamar", artistEmoji: "🔱", artistColor: "#ef4444", tour: "The Pop Out Tour", venue: "Kia Forum", city: "Los Angeles", country: "USA", date: "2025-10-01", time: "8:00 PM", price: "$90–$250", category: "hiphop", ticketsLeft: 88, hot: true },
  { id: 5, artist: "BTS", artistEmoji: "⭐", artistColor: "#a855f7", tour: "Permission to Dance On Stage", venue: "Olympic Stadium", city: "Seoul", country: "South Korea", date: "2025-10-10", time: "6:00 PM", price: "₩150,000–₩300,000", category: "kpop", ticketsLeft: 620, hot: true },
  { id: 6, artist: "Dua Lipa", artistEmoji: "✨", artistColor: "#d946ef", tour: "Radical Optimism Tour", venue: "Accor Arena", city: "Paris", country: "France", date: "2025-10-22", time: "8:30 PM", price: "€70–€220", category: "pop", ticketsLeft: 175, hot: false },
  { id: 7, artist: "Drake", artistEmoji: "💎", artistColor: "#f59e0b", tour: "It's All a Blur", venue: "Rogers Centre", city: "Toronto", country: "Canada", date: "2025-11-05", time: "7:00 PM", price: "$100–$350", category: "hiphop", ticketsLeft: 430, hot: false },
  { id: 8, artist: "Olivia Rodrigo", artistEmoji: "💜", artistColor: "#8b5cf6", tour: "GUTS World Tour", venue: "The Forum", city: "Inglewood", country: "USA", date: "2025-11-12", time: "7:00 PM", price: "$80–$200", category: "pop", ticketsLeft: 28, hot: true },
  { id: 9, artist: "Billie Eilish", artistEmoji: "🖤", artistColor: "#10b981", tour: "Hit Me Hard and Soft", venue: "United Center", city: "Chicago", country: "USA", date: "2025-11-20", time: "7:30 PM", price: "$75–$180", category: "pop", ticketsLeft: 110, hot: false },
  { id: 10, artist: "Bad Bunny", artistEmoji: "🐰", artistColor: "#f97316", tour: "Most Wanted Tour", venue: "Estadio Azteca", city: "Mexico City", country: "Mexico", date: "2025-12-03", time: "9:00 PM", price: "$60–$200", category: "latin", ticketsLeft: 890, hot: true },
  { id: 11, artist: "Imagine Dragons", artistEmoji: "🐉", artistColor: "#ef4444", tour: "LOOM World Tour", venue: "T-Mobile Arena", city: "Las Vegas", country: "USA", date: "2025-12-14", time: "8:00 PM", price: "$85–$220", category: "rock", ticketsLeft: 250, hot: false },
  { id: 12, artist: "SZA", artistEmoji: "💫", artistColor: "#a855f7", tour: "SOS Tour", venue: "Chase Center", city: "San Francisco", country: "USA", date: "2026-01-08", time: "7:30 PM", price: "$90–$280", category: "rb", ticketsLeft: 67, hot: true },
  { id: 13, artist: "Coldplay", artistEmoji: "🌈", artistColor: "#06b6d4", tour: "Music of the Spheres", venue: "Wembley Stadium", city: "London", country: "UK", date: "2026-01-16", time: "7:00 PM", price: "£65–£180", category: "rock", ticketsLeft: 540, hot: false },
  { id: 14, artist: "Peso Pluma", artistEmoji: "🌶️", artistColor: "#ec4899", tour: "Exodo World Tour", venue: "Staples Center", city: "Los Angeles", country: "USA", date: "2026-01-25", time: "8:30 PM", price: "$70–$190", category: "latin", ticketsLeft: 320, hot: true },
  { id: 15, artist: "BLACKPINK", artistEmoji: "🌸", artistColor: "#ec4899", tour: "BORNPINK World Tour", venue: "Tokyo Dome", city: "Tokyo", country: "Japan", date: "2026-02-07", time: "6:30 PM", price: "¥15,000–¥35,000", category: "kpop", ticketsLeft: 410, hot: false },
  { id: 16, artist: "Harry Styles", artistEmoji: "🌈", artistColor: "#06b6d4", tour: "Love On Tour", venue: "Ziggo Dome", city: "Amsterdam", country: "Netherlands", date: "2026-02-18", time: "7:30 PM", price: "€90–€250", category: "pop", ticketsLeft: 95, hot: false },
  { id: 17, artist: "Noah Kahan", artistEmoji: "🍂", artistColor: "#f97316", tour: "Stick Season Tour", venue: "Red Rocks Amphitheatre", city: "Morrison", country: "USA", date: "2026-03-05", time: "6:00 PM", price: "$65–$150", category: "indie", ticketsLeft: 44, hot: true },
  { id: 18, artist: "Tyla", artistEmoji: "🌟", artistColor: "#10b981", tour: "Water World Tour", venue: "Royal Albert Hall", city: "London", country: "UK", date: "2026-03-14", time: "7:30 PM", price: "£55–£140", category: "rb", ticketsLeft: 180, hot: false },
  { id: 19, artist: "Doja Cat", artistEmoji: "🐱", artistColor: "#d946ef", tour: "Scarlet Tour", venue: "Barclays Center", city: "New York", country: "USA", date: "2026-03-22", time: "8:00 PM", price: "$80–$200", category: "pop", ticketsLeft: 220, hot: false },
  { id: 20, artist: "GloRilla", artistEmoji: "💪", artistColor: "#ef4444", tour: "Glorious Tour", venue: "First Horizon Coliseum", city: "Memphis", country: "USA", date: "2026-04-03", time: "7:00 PM", price: "$50–$140", category: "hiphop", ticketsLeft: 380, hot: true },
  { id: 21, artist: "Victoria Monét", artistEmoji: "👑", artistColor: "#d946ef", tour: "JAGUAR II Tour", venue: "The Wiltern", city: "Los Angeles", country: "USA", date: "2026-04-11", time: "8:00 PM", price: "$75–$180", category: "rb", ticketsLeft: 62, hot: true },
  { id: 22, artist: "Conan Gray", artistEmoji: "💜", artistColor: "#6366f1", tour: "Found Heaven Tour", venue: "The Roxy", city: "Los Angeles", country: "USA", date: "2026-04-19", time: "7:30 PM", price: "$60–$140", category: "indie", ticketsLeft: 110, hot: false },
  { id: 23, artist: "Tate McRae", artistEmoji: "✨", artistColor: "#f59e0b", tour: "Think Later Tour", venue: "Scotiabank Arena", city: "Toronto", country: "Canada", date: "2026-05-02", time: "7:30 PM", price: "$70–$170", category: "pop", ticketsLeft: 290, hot: false },
  { id: 24, artist: "Doechii", artistEmoji: "🐊", artistColor: "#d946ef", tour: "Alligator Bites Tour", venue: "House of Blues", city: "Orlando", country: "USA", date: "2026-05-15", time: "8:00 PM", price: "$55–$130", category: "hiphop", ticketsLeft: 55, hot: true },
];

const CATEGORIES = ["all", "pop", "hiphop", "rock", "electronic", "latin", "rb", "indie", "kpop"] as const;
const CATEGORY_LABELS: Record<string, string> = { all: "All", pop: "Pop", hiphop: "Hip-Hop", rock: "Rock", electronic: "Electronic", latin: "Latin", rb: "R&B", indie: "Indie", kpop: "K-Pop" };

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function daysUntil(dateStr: string): number {
  const today = new Date();
  const event = new Date(dateStr + "T00:00:00");
  return Math.ceil((event.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function ConcertsPage() {
  const [filter, setFilter] = useState<typeof CATEGORIES[number]>("all");
  const [search, setSearch] = useState("");
  const [alerts, setAlerts] = useState<Set<number>>(() => {
    try {
      const saved = localStorage.getItem("concert-alerts");
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch { return new Set(); }
  });
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem("concert-alerts", JSON.stringify([...alerts]));
  }, [alerts]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const toggleAlert = (event: ConcertEvent) => {
    setAlerts(prev => {
      const next = new Set(prev);
      if (next.has(event.id)) {
        next.delete(event.id);
        setToast(`🔕 Alert removed for ${event.artist}`);
      } else {
        next.add(event.id);
        setToast(`🔔 You'll be notified about ${event.artist} in ${event.city}!`);
      }
      return next;
    });
  };

  const filtered = ALL_EVENTS.filter(e => {
    const matchCat = filter === "all" || e.category === filter;
    const q = search.toLowerCase();
    const matchSearch = !q || e.artist.toLowerCase().includes(q) || e.city.toLowerCase().includes(q) || e.venue.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const alertedEvents = ALL_EVENTS.filter(e => alerts.has(e.id));

  return (
    <div style={{ minHeight: "100%", background: "linear-gradient(180deg, #0d0814 0%, #0a0a0f 60%)" }}>
      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: "100px", left: "50%", transform: "translateX(-50%)",
          background: "rgba(22,22,31,0.97)", border: "1px solid rgba(168,85,247,0.4)",
          borderRadius: "12px", padding: "12px 20px", fontSize: "13px", fontWeight: "600",
          color: "#fff", zIndex: 1000, whiteSpace: "nowrap",
          boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
          animation: "slideUp 0.3s ease",
        }}>{toast}</div>
      )}

      {/* Hero */}
      <div style={{
        position: "relative", overflow: "hidden",
        background: "linear-gradient(135deg, #1a0f05 0%, #0f1a2e 50%, #0a0a0f 100%)",
        padding: "clamp(40px, 6vw, 80px) clamp(20px, 5vw, 60px) 60px",
      }}>
        <div style={{ position: "absolute", top: "-20%", right: "0", width: "clamp(200px, 40vw, 500px)", height: "clamp(200px, 40vw, 500px)", background: "radial-gradient(circle, rgba(249,115,22,0.2) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(249,115,22,0.12)", border: "1px solid rgba(249,115,22,0.3)", borderRadius: "99px", padding: "6px 16px", marginBottom: "20px" }}>
            <span style={{ fontSize: "16px" }}>🎫</span>
            <span style={{ fontSize: "12px", fontWeight: "700", color: "#fdba74", letterSpacing: "1px" }}>CONCERTS & EVENTS</span>
          </div>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: "900", letterSpacing: "-1.5px", lineHeight: "1.1", marginBottom: "16px" }}>
            Live Music{" "}
            <span style={{ background: "linear-gradient(135deg, #f97316, #ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Near You</span>
          </h1>
          <p style={{ fontSize: "clamp(13px, 2vw, 15px)", color: "rgba(255,255,255,0.55)", lineHeight: "1.7", maxWidth: "500px", marginBottom: "24px" }}>
            Browse upcoming tours and events from your favorite artists. Set alerts and never miss a show again.
          </p>
          <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "rgba(255,255,255,0.6)" }}>
              <span style={{ color: "#f97316", fontSize: "16px" }}>📅</span>
              {ALL_EVENTS.length} upcoming events
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "rgba(255,255,255,0.6)" }}>
              <span style={{ color: "#ec4899", fontSize: "16px" }}>🔔</span>
              {alerts.size} alert{alerts.size !== 1 ? "s" : ""} set
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: "0 clamp(20px, 5vw, 60px) 80px" }}>
        {/* My Alerts */}
        {alertedEvents.length > 0 && (
          <div style={{ paddingTop: "40px", marginBottom: "40px" }}>
            <h2 style={{ fontSize: "clamp(1.1rem, 2.5vw, 1.4rem)", fontWeight: "800", letterSpacing: "-0.5px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>🔔</span> My Alerts
              <span style={{ fontSize: "11px", background: "linear-gradient(135deg, #f97316, #ec4899)", borderRadius: "99px", padding: "2px 8px", color: "#fff", fontWeight: "800" }}>{alertedEvents.length}</span>
            </h2>
            <div style={{ display: "flex", gap: "10px", overflowX: "auto", paddingBottom: "8px" }}>
              {alertedEvents.map(e => (
                <div key={e.id} style={{
                  flexShrink: 0, background: `${e.artistColor}18`, border: `1px solid ${e.artistColor}40`,
                  borderRadius: "12px", padding: "12px 16px", minWidth: "200px",
                }}>
                  <div style={{ fontSize: "16px", marginBottom: "4px" }}>{e.artistEmoji}</div>
                  <div style={{ fontSize: "13px", fontWeight: "700", color: "#fff", marginBottom: "2px" }}>{e.artist}</div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", marginBottom: "8px" }}>{e.city} · {formatDate(e.date)}</div>
                  <button onClick={() => toggleAlert(e)} style={{
                    background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)",
                    color: "#ef4444", borderRadius: "6px", padding: "4px 10px",
                    fontSize: "11px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit",
                  }}>Remove Alert</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filters */}
        <div style={{ paddingTop: alertedEvents.length > 0 ? "0" : "40px", marginBottom: "24px" }}>
          {/* Search */}
          <div style={{ position: "relative", marginBottom: "16px", maxWidth: "440px" }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.35)", pointerEvents: "none" }}>
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input type="text" placeholder="Search artist or city..." value={search} onChange={e => setSearch(e.target.value)} style={{
              width: "100%", padding: "10px 14px 10px 38px", borderRadius: "10px",
              background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
              color: "#fff", fontSize: "13px", outline: "none", fontFamily: "inherit",
            }} />
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setFilter(c)} style={{
                padding: "7px 16px", borderRadius: "99px", fontSize: "12px", fontWeight: "700",
                background: filter === c ? "linear-gradient(135deg, #f97316, #ec4899)" : "rgba(255,255,255,0.06)",
                border: filter === c ? "none" : "1px solid rgba(255,255,255,0.1)",
                color: filter === c ? "#fff" : "rgba(255,255,255,0.65)",
                cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
              }}>{CATEGORY_LABELS[c]}</button>
            ))}
          </div>
        </div>

        {/* Events Grid */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "rgba(255,255,255,0.35)" }}>
            <div style={{ fontSize: "48px", marginBottom: "12px" }}>🔍</div>
            <p style={{ fontSize: "15px" }}>No events found. Try a different search or filter.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 340px), 1fr))", gap: "16px" }}>
            {filtered.map(event => {
              const isAlerted = alerts.has(event.id);
              const days = daysUntil(event.date);
              const soldOut = event.ticketsLeft < 10;
              return (
                <div key={event.id} style={{
                  background: "rgba(22,22,31,0.85)", border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: "18px", padding: "20px", position: "relative", overflow: "hidden",
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.transform = "translateY(-3px)";
                  el.style.borderColor = `${event.artistColor}50`;
                  el.style.boxShadow = `0 12px 40px ${event.artistColor}12`;
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.transform = "none";
                  el.style.borderColor = "rgba(255,255,255,0.07)";
                  el.style.boxShadow = "none";
                }}>
                  {/* Background glow */}
                  <div style={{ position: "absolute", top: 0, left: 0, width: "80px", height: "80px", background: `radial-gradient(circle at top left, ${event.artistColor}18, transparent 70%)`, pointerEvents: "none" }} />

                  {/* Hot badge */}
                  {event.hot && (
                    <div style={{ position: "absolute", top: "14px", right: "14px", fontSize: "10px", fontWeight: "800", background: "linear-gradient(135deg, #f97316, #ef4444)", borderRadius: "6px", padding: "3px 8px", color: "#fff" }}>🔥 HOT</div>
                  )}

                  <div style={{ display: "flex", gap: "14px", marginBottom: "16px" }}>
                    {/* Artist avatar */}
                    <div style={{
                      width: "56px", height: "56px", borderRadius: "14px", flexShrink: 0,
                      background: `linear-gradient(135deg, ${event.artistColor}, ${event.artistColor}55)`,
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: "26px",
                    }}>{event.artistEmoji}</div>

                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "16px", fontWeight: "800", marginBottom: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{event.artist}</div>
                      <div style={{ fontSize: "12px", color: event.artistColor, fontWeight: "600", marginBottom: "2px" }}>{event.tour}</div>
                      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)" }}>{CATEGORY_LABELS[event.category]}</div>
                    </div>
                  </div>

                  {/* Event details */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "16px" }}>
                    <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: "8px", padding: "8px 10px" }}>
                      <div style={{ fontSize: "9px", color: "rgba(255,255,255,0.4)", fontWeight: "700", letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: "3px" }}>DATE</div>
                      <div style={{ fontSize: "12px", fontWeight: "700" }}>{formatDate(event.date)}</div>
                      <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.45)", marginTop: "1px" }}>{event.time}</div>
                    </div>
                    <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: "8px", padding: "8px 10px" }}>
                      <div style={{ fontSize: "9px", color: "rgba(255,255,255,0.4)", fontWeight: "700", letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: "3px" }}>LOCATION</div>
                      <div style={{ fontSize: "12px", fontWeight: "700", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{event.city}</div>
                      <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.45)", marginTop: "1px" }}>{event.country}</div>
                    </div>
                    <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: "8px", padding: "8px 10px" }}>
                      <div style={{ fontSize: "9px", color: "rgba(255,255,255,0.4)", fontWeight: "700", letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: "3px" }}>TICKETS</div>
                      <div style={{ fontSize: "12px", fontWeight: "700", color: soldOut ? "#ef4444" : "#fff" }}>{soldOut ? "Almost sold out!" : `${event.ticketsLeft} left`}</div>
                    </div>
                    <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: "8px", padding: "8px 10px" }}>
                      <div style={{ fontSize: "9px", color: "rgba(255,255,255,0.4)", fontWeight: "700", letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: "3px" }}>PRICE</div>
                      <div style={{ fontSize: "11px", fontWeight: "700" }}>{event.price}</div>
                    </div>
                  </div>

                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", marginBottom: "12px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    📍 {event.venue}
                    {days > 0 && <span style={{ marginLeft: "8px", color: days < 30 ? "#f97316" : "rgba(255,255,255,0.3)" }}> · {days} days away</span>}
                  </div>

                  {/* Action buttons */}
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button onClick={() => toggleAlert(event)} style={{
                      flex: 1, padding: "10px", borderRadius: "10px",
                      background: isAlerted ? "rgba(168,85,247,0.15)" : "rgba(255,255,255,0.06)",
                      border: `1px solid ${isAlerted ? "rgba(168,85,247,0.4)" : "rgba(255,255,255,0.12)"}`,
                      color: isAlerted ? "#a855f7" : "rgba(255,255,255,0.7)",
                      fontSize: "12px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                      transition: "all 0.15s",
                    }}>
                      {isAlerted ? "🔔 Alerted" : "🔕 Alert Me"}
                    </button>
                    <a href={`https://www.ticketmaster.com/search?q=${encodeURIComponent(event.artist)}`} target="_blank" rel="noopener noreferrer" style={{
                      flex: 1, padding: "10px", borderRadius: "10px",
                      background: `linear-gradient(135deg, ${event.artistColor}25, ${event.artistColor}10)`,
                      border: `1px solid ${event.artistColor}40`,
                      color: event.artistColor, fontSize: "12px", fontWeight: "700",
                      cursor: "pointer", fontFamily: "inherit", textDecoration: "none",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                    }}>
                      🎫 Get Tickets
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideUp { from { opacity: 0; transform: translateX(-50%) translateY(10px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
      `}</style>
    </div>
  );
}
