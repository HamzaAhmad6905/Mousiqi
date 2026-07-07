import logo from "@assets/ChatGPT_Image_Jun_9,_2026,_03_56_43_AM_1781535507229.png";

export default function Download() {
  return (
    <section style={{
      padding: "100px 0",
      background: "linear-gradient(135deg, #0d0814 0%, #110a1e 50%, #0a0a0f 100%)",
      position: "relative",
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        transform: "translate(-50%, -50%)",
        width: "800px", height: "400px",
        background: "radial-gradient(ellipse, rgba(168,85,247,0.1) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "0 clamp(20px, 5vw, 60px)", position: "relative", textAlign: "center" }}>
        <div style={{
          width: "80px", height: "80px",
          margin: "0 auto 28px",
          borderRadius: "24px",
          background: "linear-gradient(135deg, rgba(168,85,247,0.2), rgba(236,72,153,0.1))",
          border: "1px solid rgba(168,85,247,0.3)",
          display: "flex", alignItems: "center", justifyContent: "center",
          animation: "float 4s ease-in-out infinite",
        }}>
          <img src={logo} alt="Mousiqi" style={{ width: "52px", height: "52px", objectFit: "contain" }} />
        </div>

        <div className="section-label" style={{ display: "flex", justifyContent: "center" }}>Get the app</div>
        <h2 className="section-title" style={{ marginBottom: "20px" }}>
          Take Mousiqi{" "}
          <span style={{
            background: "linear-gradient(135deg, #a855f7, #ec4899)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
          }}>everywhere</span>
        </h2>
        <p style={{
          fontSize: "1.1rem", color: "rgba(255,255,255,0.55)",
          lineHeight: "1.75", maxWidth: "480px", margin: "0 auto 48px",
        }}>
          Stream on the go with our mobile apps. Available on iPhone, iPad, and Android — completely free.
        </p>

        <div style={{ display: "flex", justifyContent: "center", gap: "16px", flexWrap: "wrap" }}>
          {/* App Store */}
          <a href="#" style={{
            display: "flex", alignItems: "center", gap: "14px",
            background: "#000", border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: "14px", padding: "14px 24px",
            textDecoration: "none", color: "#fff",
            transition: "all 0.2s ease", minWidth: "180px",
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.borderColor = "rgba(168,85,247,0.4)";
            (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)";
            (e.currentTarget as HTMLElement).style.boxShadow = "0 10px 30px rgba(0,0,0,0.5)";
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.15)";
            (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
            (e.currentTarget as HTMLElement).style.boxShadow = "none";
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
            </svg>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.55)", marginBottom: "2px" }}>Download on the</div>
              <div style={{ fontSize: "15px", fontWeight: "700" }}>App Store</div>
            </div>
          </a>

          {/* Google Play */}
          <a href="#" style={{
            display: "flex", alignItems: "center", gap: "14px",
            background: "#000", border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: "14px", padding: "14px 24px",
            textDecoration: "none", color: "#fff",
            transition: "all 0.2s ease", minWidth: "180px",
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.borderColor = "rgba(168,85,247,0.4)";
            (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)";
            (e.currentTarget as HTMLElement).style.boxShadow = "0 10px 30px rgba(0,0,0,0.5)";
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.15)";
            (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
            (e.currentTarget as HTMLElement).style.boxShadow = "none";
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M3.18 23.94a2.97 2.97 0 0 1-.6-1.94V2a2.97 2.97 0 0 1 .6-1.94L3.31 0l12.17 12.17-12.17 12.17-.13-.2z" fill="#4CAF50"/>
              <path d="M19.84 16.62L15.48 12l4.36-4.62 2.28 1.31c.65.37 1.04 1.02 1.04 1.72s-.39 1.35-1.04 1.72l-2.28 1.49z" fill="#FFD600"/>
              <path d="M3.18 23.94l12.3-12.27-3.36-3.36L3.18 23.94z" fill="#F44336"/>
              <path d="M3.18 0l12.3 12.17-3.36 3.36L3.18 0z" fill="#4CAF50"/>
            </svg>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.55)", marginBottom: "2px" }}>Get it on</div>
              <div style={{ fontSize: "15px", fontWeight: "700" }}>Google Play</div>
            </div>
          </a>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }
      `}</style>
    </section>
  );
}
