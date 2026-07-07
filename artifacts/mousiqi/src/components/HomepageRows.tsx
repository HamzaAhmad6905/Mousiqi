import { useEffect, useState } from "react";
import { usePlayer } from "../context/PlayerContext";
import type { Song } from "../data/songs";
import { getHomepageData, getExploreData } from "../services/musicService";

// ── Skeleton card ─────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div style={{
      width: "152px", flexShrink: 0,
      background: "rgba(255,255,255,0.04)",
      borderRadius: "12px", padding: "10px",
    }}>
      <div style={{ width: "100%", aspectRatio: "1", borderRadius: "8px", background: "rgba(255,255,255,0.07)", marginBottom: "10px" }} />
      <div style={{ height: "11px", background: "rgba(255,255,255,0.06)", borderRadius: "4px", marginBottom: "6px", width: "75%" }} />
      <div style={{ height: "10px", background: "rgba(255,255,255,0.04)", borderRadius: "4px", width: "55%" }} />
    </div>
  );
}

// ── Song card ─────────────────────────────────────────────────────────────────
function SongCard({ song, queue, artistMode }: { song: Song; queue: Song[]; artistMode?: boolean }) {
  const { play, currentSong, isPlaying } = usePlayer();
  const isActive = currentSong?.id === song.id;
  const [imgError, setImgError] = useState(false);

  function handleClick() {
    // Fix 1 — verify each card has its own unique song object
    console.log("Playing:", song.id, song.title, "| externalId:", song.externalId ?? "static");
    play(song, queue);
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={e => e.key === "Enter" && handleClick()}
      style={{
        width: "152px", flexShrink: 0, cursor: "pointer",
        borderRadius: "12px", padding: "10px",
        background: isActive ? "rgba(168,85,247,0.1)" : "rgba(255,255,255,0.02)",
        border: isActive ? "1px solid rgba(168,85,247,0.25)" : "1px solid transparent",
        transition: "all 0.18s", outline: "none",
      }}
      onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; }}
      onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)"; }}
    >
      {/* Art */}
      <div style={{ position: "relative", marginBottom: "10px" }}>
        {song.imageUrl && !imgError ? (
          <img
            src={song.imageUrl}
            alt={artistMode ? song.artist : song.title}
            onError={() => setImgError(true)}
            style={{
              width: "100%", aspectRatio: "1",
              borderRadius: artistMode ? "50%" : "8px",
              objectFit: "cover", display: "block",
            }}
          />
        ) : (
          <div style={{
            width: "100%", aspectRatio: "1",
            borderRadius: artistMode ? "50%" : "8px",
            background: `linear-gradient(135deg, ${song.color}, ${song.color}66)`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {artistMode ? (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="rgba(255,255,255,0.7)">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
            ) : (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="rgba(255,255,255,0.7)">
                <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
              </svg>
            )}
          </div>
        )}

        {/* Playing indicator */}
        {isActive && isPlaying && (
          <div style={{
            position: "absolute", bottom: "6px", right: "6px",
            background: "rgba(0,0,0,0.65)", borderRadius: "50%",
            width: "28px", height: "28px",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <div style={{ display: "flex", gap: "2px", alignItems: "flex-end", height: "14px" }}>
              {[1, 2, 3].map(k => (
                <div key={k} style={{
                  width: "2px", background: "#a855f7", borderRadius: "1px",
                  animation: `soundwave ${0.4 + k * 0.1}s ease-in-out infinite alternate`,
                  height: "100%",
                }} />
              ))}
            </div>
          </div>
        )}

        {/* Preview-only badge */}
        {song.streamable === false && (
          <span style={{
            position: "absolute", top: "5px", left: "5px",
            background: "rgba(0,0,0,0.72)", color: "rgba(255,255,255,0.5)",
            fontSize: "9px", fontWeight: "700", letterSpacing: "0.5px",
            padding: "2px 6px", borderRadius: "4px", backdropFilter: "blur(4px)",
          }}>PREVIEW</span>
        )}
      </div>

      {/* Text */}
      <div style={{
        fontSize: "12px", fontWeight: "600",
        color: isActive ? "#a855f7" : "#fff",
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: "3px",
      }}>
        {artistMode ? song.artist : song.title}
      </div>
      <div style={{
        fontSize: "11px", color: "rgba(255,255,255,0.4)",
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
      }}>
        {artistMode ? song.genre : song.artist}
      </div>
    </div>
  );
}

// ── Horizontal scroll row ─────────────────────────────────────────────────────
function ScrollRow({
  label, songs, loading, artistMode,
}: { label: string; songs: Song[]; loading: boolean; artistMode?: boolean }) {
  if (!loading && songs.length === 0) return null;
  return (
    <div style={{ marginBottom: "40px" }}>
      <h3 style={{ fontSize: "18px", fontWeight: "800", letterSpacing: "-0.5px", marginBottom: "16px", color: "#fff" }}>
        {label}
      </h3>
      <div style={{
        display: "flex", gap: "12px", overflowX: "auto",
        paddingBottom: "8px", scrollbarWidth: "none", msOverflowStyle: "none",
      }} className="hide-scrollbar">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
          : songs.map((song, i) => (
              <SongCard
                key={`${label}|${song.externalId || song.id}`}
                song={song}
                queue={songs.filter((_, j) => j !== i)}
                artistMode={artistMode}
              />
            ))}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function HomepageRows() {
  const [primary, setPrimary] = useState<{
    trending: Song[]; newReleases: Song[]; topArtists: Song[];
  }>({ trending: [], newReleases: [], topArtists: [] });
  const [extra, setExtra] = useState<{
    urdu: Song[]; pakistani: Song[]; global: Song[];
  }>({ urdu: [], pakistani: [], global: [] });
  const [primaryLoading, setPrimaryLoading] = useState(true);
  const [extraLoading, setExtraLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    // Phase 1 — fast: trending, new releases, top artists
    getHomepageData().then(result => {
      if (!cancelled) { setPrimary(result); setPrimaryLoading(false); }
    });

    // Phase 2 — deferred: urdu, pakistani, global (slightly delayed to not race Phase 1)
    const timer = setTimeout(() => {
      getExploreData().then(result => {
        if (!cancelled) { setExtra(result); setExtraLoading(false); }
      });
    }, 200);

    return () => { cancelled = true; clearTimeout(timer); };
  }, []);

  // Only hide the section when ALL rows (primary + extra) are empty after loading
  const noData =
    !primaryLoading && !extraLoading &&
    primary.trending.length === 0 && primary.newReleases.length === 0 &&
    extra.urdu.length === 0 && extra.pakistani.length === 0 && extra.global.length === 0;
  if (noData) return null;

  return (
    <section style={{ padding: "48px clamp(16px, 4vw, 48px) 0" }}>
      {/* Phase 1 rows */}
      <ScrollRow label="🔥 Trending Now"  songs={primary.trending}   loading={primaryLoading} />
      <ScrollRow label="🎵 New Releases"  songs={primary.newReleases} loading={primaryLoading} />
      <ScrollRow label="🎤 Top Artists"   songs={primary.topArtists}  loading={primaryLoading} artistMode />

      {/* Phase 2 rows — Fix 2 */}
      <ScrollRow label="🇵🇰 Urdu Hits"        songs={extra.urdu}      loading={extraLoading} />
      <ScrollRow label="⭐ Pakistani Stars"    songs={extra.pakistani}  loading={extraLoading} />
      <ScrollRow label="🌍 Global Hits"        songs={extra.global}     loading={extraLoading} />

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        @keyframes soundwave { 0%, 100% { transform: scaleY(0.3); } 50% { transform: scaleY(1); } }
      `}</style>
    </section>
  );
}
