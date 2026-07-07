import { useEffect, useRef } from "react";
import { audioEngine } from "../audio/AudioEngine";
import { usePlayer } from "../context/PlayerContext";

interface AudioVisualizerProps {
  height?: number;
  bars?: number;
  color?: string;
  style?: React.CSSProperties;
  mode?: "bars" | "wave" | "mirror";
}

export default function AudioVisualizer({
  height = 48,
  bars = 48,
  color = "#a855f7",
  style,
  mode = "bars",
}: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | undefined>(undefined);
  const { isPlaying } = usePlayer();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext("2d");
    if (!ctx2d) return;

    // Parse hex color to rgb
    const hex = color.replace("#", "");
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);

    const draw = () => {
      const analyser = audioEngine.getAnalyser();
      const W = canvas.width;
      const H = canvas.height;
      ctx2d.clearRect(0, 0, W, H);

      if (!analyser || !isPlaying) {
        // Idle animation — gentle flat wave
        ctx2d.strokeStyle = `rgba(${r},${g},${b},0.25)`;
        ctx2d.lineWidth = 1.5;
        ctx2d.beginPath();
        const t = Date.now() / 1000;
        for (let x = 0; x < W; x++) {
          const y = H / 2 + Math.sin((x / W) * Math.PI * 4 + t * 2) * 3;
          if (x === 0) ctx2d.moveTo(x, y);
          else ctx2d.lineTo(x, y);
        }
        ctx2d.stroke();
        rafRef.current = requestAnimationFrame(draw);
        return;
      }

      const bufferLen = analyser.frequencyBinCount;
      const freqData = new Uint8Array(bufferLen);
      analyser.getByteFrequencyData(freqData);

      if (mode === "wave") {
        const timeData = new Uint8Array(bufferLen);
        analyser.getByteTimeDomainData(timeData);
        ctx2d.strokeStyle = `rgba(${r},${g},${b},0.9)`;
        ctx2d.lineWidth = 2;
        ctx2d.beginPath();
        const sliceW = W / bufferLen;
        for (let i = 0; i < bufferLen; i++) {
          const v = timeData[i] / 128;
          const y = (v * H) / 2;
          if (i === 0) ctx2d.moveTo(0, y);
          else ctx2d.lineTo(i * sliceW, y);
        }
        ctx2d.stroke();
      } else if (mode === "mirror") {
        const barW = W / bars;
        for (let i = 0; i < bars; i++) {
          const di = Math.floor((i / bars) * bufferLen * 0.8);
          const val = freqData[di] / 255;
          const bH = val * (H / 2 - 2);
          const grad = ctx2d.createLinearGradient(0, H / 2, 0, H / 2 - bH);
          grad.addColorStop(0, `rgba(${r},${g},${b},0.9)`);
          grad.addColorStop(1, `rgba(${r},${g},${b},0.2)`);
          ctx2d.fillStyle = grad;
          const x = i * barW + 1;
          const w = barW - 2;
          ctx2d.fillRect(x, H / 2 - bH, w, bH);
          ctx2d.fillRect(x, H / 2, w, bH);
        }
      } else {
        // bars (default)
        const barW = W / bars;
        for (let i = 0; i < bars; i++) {
          const di = Math.floor((i / bars) * bufferLen * 0.75);
          const val = freqData[di] / 255;
          const bH = Math.max(2, val * H);
          const grad = ctx2d.createLinearGradient(0, H, 0, H - bH);
          grad.addColorStop(0, `rgba(${r},${g},${b},1)`);
          grad.addColorStop(0.6, `rgba(${r},${g},${b},0.7)`);
          grad.addColorStop(1, `rgba(236,72,153,0.9)`);
          ctx2d.fillStyle = grad;
          ctx2d.fillRect(i * barW + 1, H - bH, barW - 2, bH);
        }
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [isPlaying, color, bars, height, mode]);

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={height * 2}
      style={{
        width: "100%",
        height: `${height}px`,
        display: "block",
        ...style,
      }}
    />
  );
}
