import { useState, useEffect } from "react";
import { audioEngine, EQ_LABELS, EQ_PRESETS } from "../audio/AudioEngine";

interface EQPanelProps {
  onClose: () => void;
}

const PRESET_NAMES = Object.keys(EQ_PRESETS);

export default function EQPanel({ onClose }: EQPanelProps) {
  const [gains, setGains] = useState<number[]>(() => audioEngine.getEQGains());
  const [activePreset, setActivePreset] = useState<string | null>("Flat");

  useEffect(() => {
    // Sync with current engine state
    setGains(audioEngine.getEQGains());
  }, []);

  const handleSlider = (i: number, value: number) => {
    const next = [...gains];
    next[i] = value;
    setGains(next);
    audioEngine.setEQGain(i, value);
    setActivePreset(null);
  };

  const applyPreset = (name: string) => {
    setActivePreset(name);
    const preset = EQ_PRESETS[name];
    setGains([...preset]);
    preset.forEach((gain, i) => audioEngine.setEQGain(i, gain));
  };

  const resetAll = () => applyPreset("Flat");

  return (
    <div style={{
      position: "fixed", right: 0, top: 0, bottom: "88px",
      width: "340px", background: "#13101a",
      borderLeft: "1px solid rgba(255,255,255,0.08)",
      display: "flex", flexDirection: "column",
      zIndex: 200, boxShadow: "-20px 0 60px rgba(0,0,0,0.5)",
      animation: "slideInRight 0.25s ease",
    }}>
      {/* Header */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "20px 20px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)", flexShrink: 0,
      }}>
        <div>
          <div style={{ fontWeight: "800", fontSize: "16px" }}>Equalizer</div>
          <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginTop: "2px" }}>
            10-Band EQ · {activePreset ?? "Custom"}
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <button onClick={resetAll} style={{
            background: "rgba(255,255,255,0.06)", border: "none", borderRadius: "8px",
            padding: "6px 12px", cursor: "pointer", color: "rgba(255,255,255,0.6)",
            fontFamily: "inherit", fontSize: "12px", fontWeight: "600",
          }}>Reset</button>
          <button onClick={onClose} style={{
            background: "rgba(255,255,255,0.08)", border: "none", borderRadius: "50%",
            width: "34px", height: "34px", cursor: "pointer", color: "rgba(255,255,255,0.7)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
          </button>
        </div>
      </div>

      {/* Presets */}
      <div style={{ padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
        <div style={{ fontSize: "10px", fontWeight: "700", letterSpacing: "1px", color: "rgba(255,255,255,0.3)", textTransform: "uppercase", marginBottom: "10px" }}>Presets</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
          {PRESET_NAMES.map(name => (
            <button key={name} onClick={() => applyPreset(name)} style={{
              padding: "5px 12px", borderRadius: "99px", cursor: "pointer",
              fontFamily: "inherit", fontSize: "12px", fontWeight: "600",
              border: activePreset === name ? "1px solid #a855f7" : "1px solid rgba(255,255,255,0.12)",
              background: activePreset === name ? "rgba(168,85,247,0.2)" : "rgba(255,255,255,0.04)",
              color: activePreset === name ? "#a855f7" : "rgba(255,255,255,0.65)",
              transition: "all 0.15s",
            }}>
              {name}
            </button>
          ))}
        </div>
      </div>

      {/* EQ Sliders */}
      <div style={{ flex: 1, padding: "20px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {/* dB scale labels */}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", padding: "0 20px" }}>
          {["+12", "+6", "0", "-6", "-12"].map(l => (
            <span key={l} style={{ fontSize: "9px", color: "rgba(255,255,255,0.2)", lineHeight: 1 }}>{l}</span>
          ))}
        </div>

        {/* Center line */}
        <div style={{ position: "relative", marginBottom: "16px" }}>
          <div style={{
            position: "absolute", left: 0, right: 0,
            top: "50%", height: "1px", background: "rgba(255,255,255,0.08)",
            pointerEvents: "none",
          }} />

          {/* Band sliders */}
          <div style={{ display: "flex", gap: "4px", height: "180px", alignItems: "center" }}>
            {EQ_LABELS.map((label, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", height: "100%" }}>
                {/* Vertical range slider */}
                <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", width: "100%", position: "relative" }}>
                  <input
                    type="range"
                    min="-12"
                    max="12"
                    step="0.5"
                    value={gains[i] ?? 0}
                    onChange={e => handleSlider(i, parseFloat(e.target.value))}
                    style={{
                      writingMode: "vertical-lr" as const,
                      direction: "rtl" as const,
                      appearance: "slider-vertical" as unknown as undefined,
                      WebkitAppearance: "slider-vertical" as unknown as undefined,
                      width: "24px",
                      height: "160px",
                      accentColor: (gains[i] ?? 0) > 0 ? "#a855f7" : (gains[i] ?? 0) < 0 ? "#ec4899" : "rgba(255,255,255,0.4)",
                      cursor: "pointer",
                    } as React.CSSProperties}
                  />
                  {/* Value indicator */}
                  {(gains[i] ?? 0) !== 0 && (
                    <div style={{
                      position: "absolute", top: gains[i]! < 0 ? "auto" : "4px",
                      bottom: gains[i]! < 0 ? "4px" : "auto",
                      left: "50%", transform: "translateX(-50%)",
                      fontSize: "8px", fontWeight: "700",
                      color: (gains[i] ?? 0) > 0 ? "#a855f7" : "#ec4899",
                      whiteSpace: "nowrap",
                    }}>
                      {(gains[i] ?? 0) > 0 ? "+" : ""}{(gains[i] ?? 0).toFixed(1)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Band frequency labels */}
        <div style={{ display: "flex", gap: "4px" }}>
          {EQ_LABELS.map((label, i) => (
            <div key={i} style={{ flex: 1, textAlign: "center" }}>
              <div style={{ fontSize: "9px", color: "rgba(255,255,255,0.35)", fontWeight: "600" }}>{label}</div>
              <div style={{ fontSize: "7px", color: "rgba(255,255,255,0.2)", marginTop: "1px" }}>Hz</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tip */}
      <div style={{ padding: "12px 20px", borderTop: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
        <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", lineHeight: "1.5" }}>
          Drag sliders up to boost, down to cut each frequency band. Changes apply in real-time.
        </p>
      </div>

      <style>{`
        @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        input[type=range][style*="vertical"] { writing-mode: vertical-lr; direction: rtl; }
      `}</style>
    </div>
  );
}
