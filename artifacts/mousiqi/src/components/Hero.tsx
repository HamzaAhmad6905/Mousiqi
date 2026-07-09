import { useEffect, useRef } from "react";
import logo from "@assets/ChatGPT_Image_Jun_9,_2026,_03_56_43_AM_1781535507229.png";
import { SONGS } from "../data/songs";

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

const PREVIEW_SONGS = SONGS.slice(1, 4);

interface HeroProps {
  onBrowse: () => void;
}

export default function Hero({ onBrowse }: HeroProps) {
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
        {/* Left */}
        <div>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "8px",
            background: "rgba(168,85,247,0.12)", border: "1px solid rgba(168,85,247,0.3)",
            borderRadius: "99px", padding: "6px 16px", marginBottom: "28px",
            animation: "fadeInUp 0.6s ease forwards",
          }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#a855f7", display: "inline-block", animation: "pulse-glow 2s infinite" }} />
            <span style={{ fontSize: "12px", fontWeight: "600", color: "#c084fc", letterSpacing: "1px" }}>
              NOW STREAMING · 200M+ TRACKS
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
            <button
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
              className="btn-outline"
              style={{ fontSize: "15px", padding: "14px 36px" }}>
              Explore Features
            </button>
          </div>

          <div style={{ display: "flex", gap: "36px", flexWrap: "wrap", animation: "fadeInUp 0.6s 0.4s ease both" }}>
            {[
              { value: "200M+", label: "Songs accessible" },
              { value: "16+",   label: "Languages" },
              { value: "50+",   label: "Music genres" },
              { value: "180+",  label: "Countries covered" },
            ].map(stat => (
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
                <img src={logo} alt="now playing" style={{ width: "52px", height: "52px", objectFit: "contain" }} />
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
