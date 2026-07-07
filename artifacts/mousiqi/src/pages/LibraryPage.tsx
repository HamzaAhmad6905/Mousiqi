import { useState } from "react";
import { useUser } from "../context/UserContext";
import { usePlayer } from "../context/PlayerContext";
import { SONGS } from "../data/songs";

type Tab = "liked" | "recent" | "playlists";

interface LibraryPageProps {
  onOpenPlaylist: (playlist: import("../context/UserContext").Playlist) => void;
  onCreatePlaylist: () => void;
}

export default function LibraryPage({ onOpenPlaylist, onCreatePlaylist }: LibraryPageProps) {
  const [tab, setTab] = useState<Tab>("liked");
  const { history, playlists } = useUser();
  const { likedSongs, play, currentSong, isPlaying, toggle } = usePlayer();

  const likedSongList = SONGS.filter(s => likedSongs.has(s.id));

  const tabs = [
    { id: "liked" as Tab, label: "Liked Songs", count: likedSongList.length },
    { id: "recent" as Tab, label: "Recently Played", count: history.length },
    { id: "playlists" as Tab, label: "My Playlists", count: playlists.length },
  ];

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "40px clamp(20px, 4vw, 48px) 100px" }}>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: "900", letterSpacing: "-1px", marginBottom: "8px" }}>Your Library</h1>
        <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "14px" }}>All your music in one place</p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "28px", flexWrap: "wrap" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "8px 18px", borderRadius: "99px",
            background: tab === t.id ? "linear-gradient(135deg, #a855f7, #ec4899)" : "rgba(255,255,255,0.07)",
            border: "none", cursor: "pointer", fontFamily: "inherit",
            color: "#fff", fontSize: "13px", fontWeight: "700",
            transition: "all 0.2s",
          }}>
            {t.label}
            <span style={{ marginLeft: "6px", opacity: 0.7, fontSize: "12px" }}>({t.count})</span>
          </button>
        ))}
      </div>

      {/* Liked Songs */}
      {tab === "liked" && (
        <div>
          {likedSongList.length === 0 ? (
            <EmptyState icon="❤️" title="No liked songs yet" desc="Like a song by clicking the heart button in the player." />
          ) : (
            <>
              <div style={{ display: "flex", gap: "12px", marginBottom: "24px", alignItems: "center" }}>
                <button onClick={() => likedSongList.length > 0 && play(likedSongList[0], likedSongList.slice(1))} style={{
                  background: "linear-gradient(135deg, #a855f7, #ec4899)",
                  color: "#fff", borderRadius: "99px", padding: "12px 28px",
                  border: "none", cursor: "pointer", fontFamily: "inherit",
                  fontSize: "14px", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px",
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                  Play All
                </button>
                <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)" }}>{likedSongList.length} songs</span>
              </div>
              <SongTable songs={likedSongList} currentSong={currentSong} isPlaying={isPlaying} onPlay={(s) => play(s, likedSongList.filter(x => x.id !== s.id))} onToggle={toggle} />
            </>
          )}
        </div>
      )}

      {/* Recently Played */}
      {tab === "recent" && (
        <div>
          {history.length === 0 ? (
            <EmptyState icon="🕐" title="No listening history yet" desc="Start playing music and your history will show up here." />
          ) : (
            <>
              <div style={{ display: "flex", gap: "12px", marginBottom: "24px", alignItems: "center" }}>
                <button onClick={() => history.length > 0 && play(history[0], history.slice(1))} style={{
                  background: "linear-gradient(135deg, #a855f7, #ec4899)",
                  color: "#fff", borderRadius: "99px", padding: "12px 28px",
                  border: "none", cursor: "pointer", fontFamily: "inherit",
                  fontSize: "14px", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px",
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                  Continue Listening
                </button>
                <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)" }}>{history.length} songs</span>
              </div>
              <SongTable songs={history} currentSong={currentSong} isPlaying={isPlaying} onPlay={(s) => play(s, history.filter(x => x.id !== s.id))} onToggle={toggle} />
            </>
          )}
        </div>
      )}

      {/* Playlists */}
      {tab === "playlists" && (
        <div>
          <div style={{ marginBottom: "20px" }}>
            <button onClick={onCreatePlaylist} style={{
              display: "flex", alignItems: "center", gap: "10px",
              background: "rgba(168,85,247,0.12)", border: "1px dashed rgba(168,85,247,0.4)",
              borderRadius: "14px", padding: "14px 20px",
              cursor: "pointer", color: "#a855f7", fontFamily: "inherit",
              fontSize: "14px", fontWeight: "700", transition: "all 0.2s",
            }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.2)"}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.12)"}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13H13v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
              Create new playlist
            </button>
          </div>
          {playlists.length === 0 ? (
            <EmptyState icon="🎵" title="No playlists yet" desc="Create playlists to organize your music." />
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "16px" }}>
              {playlists.map(pl => (
                <button key={pl.id} onClick={() => onOpenPlaylist(pl)} style={{
                  background: "rgba(22,22,31,0.8)", border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: "14px", padding: "14px",
                  cursor: "pointer", fontFamily: "inherit", textAlign: "left",
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.transform = "translateY(-4px)";
                  el.style.borderColor = "rgba(168,85,247,0.3)";
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.transform = "translateY(0)";
                  el.style.borderColor = "rgba(255,255,255,0.06)";
                }}>
                  <div style={{
                    width: "100%", aspectRatio: "1", borderRadius: "8px",
                    background: `linear-gradient(135deg, ${pl.coverColor}, ${pl.coverColor}66)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "2.4rem", marginBottom: "10px",
                  }}>{pl.coverEmoji}</div>
                  <div style={{ fontSize: "13px", fontWeight: "700", color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: "3px" }}>{pl.name}</div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>{pl.songs.length} songs</div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EmptyState({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div style={{ textAlign: "center", padding: "60px 20px" }}>
      <div style={{ fontSize: "3rem", marginBottom: "16px" }}>{icon}</div>
      <h3 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "8px" }}>{title}</h3>
      <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)", maxWidth: "280px", margin: "0 auto" }}>{desc}</p>
    </div>
  );
}

function SongTable({ songs, currentSong, isPlaying, onPlay, onToggle }: {
  songs: import("../data/songs").Song[];
  currentSong: import("../data/songs").Song | null;
  isPlaying: boolean;
  onPlay: (s: import("../data/songs").Song) => void;
  onToggle: (s?: import("../data/songs").Song) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "32px 1fr 160px 80px 60px", gap: "12px", padding: "8px 12px", color: "rgba(255,255,255,0.35)", fontSize: "11px", fontWeight: "700", letterSpacing: "0.5px", textTransform: "uppercase", borderBottom: "1px solid rgba(255,255,255,0.06)", marginBottom: "4px" }}>
        <span>#</span><span>Title</span><span>Album</span><span>Genre</span><span style={{ textAlign: "right" }}>Time</span>
      </div>
      {songs.map((song, i) => {
        const active = currentSong?.id === song.id;
        return (
          <div key={`${song.id}-${i}`}
            style={{
              display: "grid", gridTemplateColumns: "32px 1fr 160px 80px 60px",
              gap: "12px", padding: "10px 12px", borderRadius: "8px",
              background: active ? "rgba(168,85,247,0.1)" : "transparent",
              cursor: "pointer", transition: "background 0.15s", alignItems: "center",
            }}
            onClick={() => active ? onToggle() : onPlay(song)}
            onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)"; }}
            onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
            <span style={{ fontSize: "12px", color: active ? "#a855f7" : "rgba(255,255,255,0.35)", textAlign: "center" }}>
              {active && isPlaying ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="#a855f7"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
              ) : (
                <span>{i + 1}</span>
              )}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
              <div style={{ width: "36px", height: "36px", borderRadius: "6px", background: `linear-gradient(135deg, ${song.color}, ${song.color}66)`, flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: "13px", fontWeight: "600", color: active ? "#a855f7" : "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.title}</div>
                <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.artist}</div>
              </div>
            </div>
            <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.album}</span>
            <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.genre}</span>
            <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", textAlign: "right" }}>{song.duration}</span>
          </div>
        );
      })}
    </div>
  );
}
