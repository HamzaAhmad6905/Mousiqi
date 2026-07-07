import { useState } from "react";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    tagline: "Start your journey",
    color: "rgba(255,255,255,0.1)",
    accentColor: "rgba(255,255,255,0.7)",
    features: [
      { text: "Full music library, with ads", available: true },
      { text: "Shuffle play on mobile", available: true },
      { text: "Standard audio quality", available: true },
      { text: "5 podcast episodes offline", available: true },
      { text: "Ad-free listening", available: false },
      { text: "Lossless Hi-Fi audio", available: false },
      { text: "Download for offline", available: false },
      { text: "AI DJ & personalization", available: false },
    ],
    cta: "Try for free",
    popular: false,
  },
  {
    name: "Premium",
    price: "$9.99",
    period: "per month",
    tagline: "The full Mousiqi experience",
    color: "linear-gradient(135deg, rgba(168,85,247,0.15), rgba(236,72,153,0.08))",
    accentColor: "#a855f7",
    features: [
      { text: "Full music library, ad-free", available: true },
      { text: "Listen anywhere, anytime", available: true },
      { text: "Lossless Hi-Fi audio", available: true },
      { text: "Download up to 10,000 songs", available: true },
      { text: "AI DJ & mood playlists", available: true },
      { text: "Real-time synced lyrics", available: true },
      { text: "Group session listening", available: true },
      { text: "Behind-the-scenes content", available: true },
    ],
    cta: "Start 3 months free",
    popular: true,
  },
  {
    name: "Family",
    price: "$15.99",
    period: "per month",
    tagline: "Up to 6 accounts",
    color: "rgba(139,92,246,0.08)",
    accentColor: "#8b5cf6",
    features: [
      { text: "6 individual accounts", available: true },
      { text: "All Premium features", available: true },
      { text: "Family mix playlist", available: true },
      { text: "Parental controls", available: true },
      { text: "Each account personalized", available: true },
      { text: "Shared family library", available: true },
      { text: "Block explicit content", available: true },
      { text: "Priority support", available: true },
    ],
    cta: "Get Family plan",
    popular: false,
  },
];

export default function Plans() {
  const [annual, setAnnual] = useState(false);

  return (
    <section id="premium" style={{
      padding: "100px 0",
      background: "linear-gradient(180deg, #110a1e 0%, #0a0a0f 100%)",
      position: "relative",
      overflow: "hidden",
    }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 clamp(20px, 5vw, 60px)", position: "relative" }}>
        <div style={{ textAlign: "center", marginBottom: "56px" }}>
          <div className="section-label" style={{ display: "flex", justifyContent: "center" }}>Pricing</div>
          <h2 className="section-title" style={{ marginBottom: "16px" }}>
            Choose your{" "}
            <span style={{
              background: "linear-gradient(135deg, #a855f7, #ec4899)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>sound</span>
          </h2>
          <p className="section-subtitle" style={{ margin: "0 auto 32px" }}>
            Cancel anytime. No hidden fees. Start free today.
          </p>

          {/* Toggle */}
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "14px",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "99px",
            padding: "6px 20px",
          }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: !annual ? "#fff" : "rgba(255,255,255,0.5)" }}>Monthly</span>
            <button
              onClick={() => setAnnual(!annual)}
              style={{
                width: "44px",
                height: "24px",
                borderRadius: "99px",
                background: annual ? "linear-gradient(135deg, #a855f7, #ec4899)" : "rgba(255,255,255,0.15)",
                border: "none",
                cursor: "pointer",
                position: "relative",
                transition: "background 0.3s",
              }}
            >
              <div style={{
                position: "absolute",
                top: "3px",
                left: annual ? "calc(100% - 21px)" : "3px",
                width: "18px",
                height: "18px",
                borderRadius: "50%",
                background: "#fff",
                transition: "left 0.3s",
              }} />
            </button>
            <span style={{ fontSize: "13px", fontWeight: "600", color: annual ? "#fff" : "rgba(255,255,255,0.5)" }}>
              Annual
              <span style={{
                marginLeft: "6px",
                fontSize: "10px",
                background: "linear-gradient(135deg, #a855f7, #ec4899)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                fontWeight: "700",
              }}>-20%</span>
            </span>
          </div>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "20px",
          alignItems: "start",
        }} className="plans-grid">
          {PLANS.map((plan, i) => (
            <div key={i} style={{
              background: plan.popular ? "linear-gradient(135deg, rgba(168,85,247,0.12), rgba(236,72,153,0.06))" : "rgba(22,22,31,0.8)",
              border: plan.popular ? "1px solid rgba(168,85,247,0.4)" : "1px solid rgba(255,255,255,0.07)",
              borderRadius: "24px",
              padding: "36px 28px",
              position: "relative",
              transition: "transform 0.25s ease, box-shadow 0.25s ease",
              marginTop: plan.popular ? 0 : "20px",
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)";
              (e.currentTarget as HTMLElement).style.boxShadow = plan.popular
                ? "0 20px 60px rgba(168,85,247,0.25)"
                : "0 16px 40px rgba(0,0,0,0.4)";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLElement).style.boxShadow = "none";
            }}>
              {plan.popular && (
                <div style={{
                  position: "absolute",
                  top: "-14px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  background: "linear-gradient(135deg, #a855f7, #ec4899)",
                  borderRadius: "99px",
                  padding: "5px 18px",
                  fontSize: "11px",
                  fontWeight: "800",
                  letterSpacing: "1px",
                  whiteSpace: "nowrap",
                  boxShadow: "0 4px 20px rgba(168,85,247,0.4)",
                }}>
                  ⭐ MOST POPULAR
                </div>
              )}

              <div style={{ marginBottom: "24px" }}>
                <div style={{
                  fontSize: "13px",
                  fontWeight: "700",
                  color: plan.accentColor,
                  letterSpacing: "1px",
                  marginBottom: "8px",
                  textTransform: "uppercase",
                }}>{plan.name}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginBottom: "6px" }}>
                  <span style={{ fontSize: "2.8rem", fontWeight: "900", letterSpacing: "-1px" }}>
                    {annual && plan.price !== "$0"
                      ? `$${(parseFloat(plan.price.slice(1)) * 0.8).toFixed(2)}`
                      : plan.price}
                  </span>
                  <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)" }}>/{plan.period}</span>
                </div>
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)" }}>{plan.tagline}</div>
              </div>

              <button style={{
                width: "100%",
                padding: "14px",
                borderRadius: "99px",
                background: plan.popular ? "linear-gradient(135deg, #a855f7, #ec4899)" : "transparent",
                border: plan.popular ? "none" : "2px solid rgba(255,255,255,0.25)",
                color: "#fff",
                fontSize: "14px",
                fontWeight: "700",
                cursor: "pointer",
                marginBottom: "28px",
                transition: "all 0.2s ease",
                boxShadow: plan.popular ? "0 4px 20px rgba(168,85,247,0.3)" : "none",
              }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLElement;
                if (plan.popular) {
                  el.style.boxShadow = "0 4px 30px rgba(168,85,247,0.5)";
                  el.style.transform = "scale(1.02)";
                } else {
                  el.style.borderColor = "rgba(255,255,255,0.5)";
                }
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLElement;
                if (plan.popular) {
                  el.style.boxShadow = "0 4px 20px rgba(168,85,247,0.3)";
                  el.style.transform = "scale(1)";
                } else {
                  el.style.borderColor = "rgba(255,255,255,0.25)";
                }
              }}>
                {plan.cta}
              </button>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {plan.features.map((feat, fi) => (
                  <div key={fi} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{
                      width: "18px",
                      height: "18px",
                      borderRadius: "50%",
                      background: feat.available
                        ? plan.popular ? "linear-gradient(135deg, #a855f7, #ec4899)" : "rgba(255,255,255,0.15)"
                        : "rgba(255,255,255,0.05)",
                      flexShrink: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}>
                      {feat.available ? (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="white">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                        </svg>
                      ) : (
                        <svg width="8" height="8" viewBox="0 0 24 24" fill="rgba(255,255,255,0.3)">
                          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                        </svg>
                      )}
                    </div>
                    <span style={{
                      fontSize: "13px",
                      color: feat.available ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.3)",
                      fontWeight: feat.available ? "500" : "400",
                    }}>{feat.text}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <p style={{
          textAlign: "center",
          fontSize: "12px",
          color: "rgba(255,255,255,0.3)",
          marginTop: "32px",
        }}>
          Prices shown in USD. Taxes may apply. Cancel anytime.
        </p>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .plans-grid {
            grid-template-columns: 1fr !important;
          }
          .plans-grid > div {
            margin-top: 0 !important;
          }
        }
      `}</style>
    </section>
  );
}
