import { useEffect, useRef } from "react";
import { usePlayer } from "../context/PlayerContext";

interface KaraokeOverlayProps {
  onClose: () => void;
}

// Genre-based lyric pools
const LYRIC_POOLS: Record<string, string[]> = {
  pop: [
    "I've been running from the thought of you all night long",
    "Something about the way you look when the light hits your eyes",
    "Baby we can make it through the storm if we just hold on",
    "Every time I close my eyes I see your face in the dark",
    "You said forever and I believed every single word",
    "Dancing in the rain with nothing but your smile to guide me home",
    "I know you feel it too, the electricity between us two",
    "Let me be the one who catches you when you fall",
    "We were young and reckless, burning like the summer sun",
    "All these empty promises but your love feels like the real one",
    "I'm a mess without you, can't you see the signs",
    "Take me back to the moment when everything felt right",
  ],
  "hip-hop": [
    "Started from the bottom now I'm climbing every day",
    "They said I'd never make it, look at me now, look at me now",
    "Real talk, I been grinding since before the break of dawn",
    "Stack it up, don't stop, keep pushing past the top",
    "Every scar a lesson, every struggle made me stronger",
    "My city raised me right, I carry it wherever I go",
    "No days off, I'm putting in the work until I'm gone",
    "Haters gonna talk but they don't know my whole story",
    "Moving in silence while they sleep, I'm leveling up",
    "Born with nothing, building everything from zero",
    "Count every blessing, live every second like it's last",
    "We don't stop, we don't quit, that's the only way to win",
  ],
  electronic: [
    "Pulse of the night running through my veins",
    "Lose yourself inside the sound, let it take control",
    "We are electric, we are infinite, we are alive",
    "Feel the bass drop, let the frequency consume you",
    "Through the static I can hear your signal calling out to me",
    "Neon lights and synthesizers painting the horizon",
    "Dancing on the edge of the digital and the divine",
    "Waves of sound crashing, breaking every wall between us",
    "We were born in the machine age, dreaming of tomorrow",
    "The rhythm knows no borders, the beat knows no name",
    "One frequency, one heartbeat, one infinite moment",
    "Rise above the noise and let the music set you free",
  ],
  rock: [
    "Turn it up, let the guitars bleed into the night",
    "We were born to run and we ain't stopping now",
    "Scream it loud, let the whole world hear your voice",
    "Nothing's gonna hold me down, I've broken every chain",
    "Blood and thunder rolling through the mountains",
    "We don't play by anybody's rules but our own",
    "Fists in the air, hearts on fire, souls untamed",
    "Every scar is proof that we survived the fight",
    "The road goes on forever and we follow every mile",
    "Louder than the storm, standing on the edge of glory",
    "Rebel heart beating wild beneath the rebel sky",
    "We were made for more than this, we were made to rise",
  ],
  jazz: [
    "Midnight conversations over candlelight and wine",
    "Smooth like velvet, warm like summer rain",
    "The saxophone cries all the things that words can't say",
    "You walked in and the whole room changed its tune",
    "Between the notes is where you find the soul",
    "Blue notes and heartaches wrapped in silk",
    "We swayed together in the amber light of closing time",
    "There's a story in every chord, a lifetime in the bridge",
    "Smoke and shadows, slow and sweet, the perfect night",
    "Some say love is complicated — I say it swings",
    "Down in New Orleans the music never really ends",
    "Let the piano carry you wherever the river flows",
  ],
  classical: [
    "In the quiet between the notes I find your voice",
    "Time stands still when the strings begin to weep",
    "Every crescendo brings me closer to the sky",
    "Beauty lives in the spaces no one dares to fill",
    "The orchestra breathes as one collective soul",
    "From the silence comes the purest sound of all",
    "Move me like the wind across an open sea",
    "Centuries of feeling pressed into a single phrase",
    "The melody remembers what the heart has long forgotten",
    "Rise and fall like breathing, like the tide, like love",
  ],
  rnb: [
    "Baby come a little closer, I've got something to say",
    "Every night without you is a little colder than the last",
    "You've got that thing that makes me lose my mind",
    "I want to spend forever wrapped up in your love",
    "Give me all your love, give me all your time",
    "We could paint the town every shade of red tonight",
    "Your love is like a melody I can't get out of my head",
    "Slow down, don't rush this, let's savor every moment",
    "I see the future when I look into your eyes",
    "You're everything I prayed for and more",
    "The way you make me feel is beyond description",
    "Stay a little longer, the night is still so young",
  ],
  country: [
    "Dirt roads and front porches, that's where I was raised",
    "She left a note on the kitchen table and drove away",
    "Old truck, cold beer, and a sky full of stars",
    "Home is wherever you are, darlin', that's the truth",
    "Tailgate down, boots on, living for the weekend",
    "My daddy said son, work hard and keep your word",
    "These hands have blisters but they built something real",
    "Southern breeze and fireflies, summer never ends",
    "We fell in love at a rodeo under the August moon",
    "Red clay soil and gospel hymns, deep in my bones",
  ],
};

function getGenreLyrics(genre: string): string[] {
  const key = genre.toLowerCase().replace(/[^a-z-]/g, "");
  for (const [k, v] of Object.entries(LYRIC_POOLS)) {
    if (key.includes(k.replace("-", "")) || k.includes(key)) return v;
  }
  return LYRIC_POOLS.pop;
}

export default function KaraokeOverlay({ onClose }: KaraokeOverlayProps) {
  const { currentSong, progress, isPlaying } = usePlayer();
  const containerRef = useRef<HTMLDivElement>(null);

  if (!currentSong) return null;

  const lyrics = getGenreLyrics(currentSong.genre);
  const totalLines = lyrics.length;
  const currentLineIndex = Math.floor(progress * totalLines);

  // Auto-scroll active lyric into view
  useEffect(() => {
    const el = containerRef.current?.querySelector<HTMLElement>("[data-active='true']");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [currentLineIndex]);

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 2000,
      background: `linear-gradient(180deg, #0a0a0f 0%, ${currentSong.color}22 50%, #0a0a0f 100%)`,
      display: "flex", flexDirection: "column",
    }}>
      {/* Header */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "20px 28px", flexShrink: 0,
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{
            width: "44px", height: "44px", borderRadius: "10px",
            background: `linear-gradient(135deg, ${currentSong.color}, ${currentSong.color}66)`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="rgba(255,255,255,0.9)">
              <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
            </svg>
          </div>
          <div>
            <div style={{ fontWeight: "800", fontSize: "16px" }}>{currentSong.title}</div>
            <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)" }}>{currentSong.artist}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <span style={{
            fontSize: "11px", fontWeight: "700", letterSpacing: "1px",
            color: "#a855f7", textTransform: "uppercase",
            background: "rgba(168,85,247,0.12)", padding: "4px 10px", borderRadius: "99px",
            border: "1px solid rgba(168,85,247,0.3)",
          }}>
            🎤 Karaoke Mode
          </span>
          {!isPlaying && (
            <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>▶ Play to start syncing</span>
          )}
          <button onClick={onClose} style={{
            background: "rgba(255,255,255,0.08)", border: "none", borderRadius: "50%",
            width: "38px", height: "38px", cursor: "pointer", color: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
          </button>
        </div>
      </div>

      {/* Lyrics scroll area */}
      <div ref={containerRef} style={{
        flex: 1, overflowY: "auto", padding: "60px 0",
        display: "flex", flexDirection: "column", alignItems: "center",
      }}>
        {/* spacer */}
        <div style={{ height: "20vh", flexShrink: 0 }} />

        {lyrics.map((line, i) => {
          const isActive = i === currentLineIndex;
          const isPast = i < currentLineIndex;
          const isNext = i === currentLineIndex + 1;
          const dist = Math.abs(i - currentLineIndex);

          return (
            <p
              key={i}
              data-active={String(isActive)}
              style={{
                fontSize: isActive ? "clamp(1.6rem, 3vw, 2.4rem)" : isNext ? "clamp(1.2rem, 2.2vw, 1.8rem)" : "clamp(1rem, 1.8vw, 1.4rem)",
                fontWeight: isActive ? "900" : isNext ? "700" : "500",
                color: isActive
                  ? "#fff"
                  : isPast
                  ? `rgba(${hexToRgb(currentSong.color)}, 0.6)`
                  : `rgba(255,255,255,${Math.max(0.1, 0.5 - dist * 0.08)})`,
                textAlign: "center",
                maxWidth: "700px",
                width: "100%",
                padding: "0 40px",
                lineHeight: isActive ? "1.3" : "1.5",
                marginBottom: "32px",
                transition: "all 0.5s ease",
                letterSpacing: isActive ? "-0.5px" : "0",
                textShadow: isActive ? `0 0 40px ${currentSong.color}80` : "none",
              }}>
              {line}
            </p>
          );
        })}

        <div style={{ height: "30vh", flexShrink: 0 }} />
      </div>

      {/* Progress bar */}
      <div style={{
        height: "3px", background: "rgba(255,255,255,0.08)",
        position: "relative", flexShrink: 0,
      }}>
        <div style={{
          height: "100%", background: `linear-gradient(90deg, ${currentSong.color}, #ec4899)`,
          width: `${progress * 100}%`, transition: "width 0.5s linear",
        }} />
      </div>
    </div>
  );
}

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return "168,85,247";
  return `${parseInt(result[1], 16)},${parseInt(result[2], 16)},${parseInt(result[3], 16)}`;
}
