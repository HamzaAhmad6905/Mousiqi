import { useState } from "react";
import type { Playlist } from "../context/UserContext";
import { useUser } from "../context/UserContext";
import { usePlayer } from "../context/PlayerContext";
import { SONGS } from "../data/songs";
import type { Song } from "../data/songs";

interface PlaylistPageProps {
  playlist: Playlist;
  onBack: () => void;
  onShare: (text: string) => void;
}

export default function PlaylistPage({ playlist: initialPlaylist, onBack, onShare }: PlaylistPageProps) {
  const { updatePlaylist, deletePlaylist, addToPlaylist, removeFromPlaylist, playlists } = useUser();
  const { play, currentSong, isPlaying, toggle } = usePlayer();

  // Get live version from context
  const playlist = playlists.find(p => p.id === initialPlaylist.id) ?? initialPlaylist;

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(playlist.name);
  const [editDesc, setEditDesc] = useState(playlist.description);
  const [showAddSongs, setShowAddSongs] = useState(false);
  const [searchQ, setSearchQ] = useState("");

  const handleSaveEdit = () => {
    updatePlaylist(playlist.id, { name: editName, description: editDesc });
    setEditing(false);
  };

  const handleDelete = () => {
    deletePlaylist(playlist.id);
    onBack();
  };

  const filteredSongs = SONGS.filter(s => {
    if (!searchQ.trim()) return true;
    const q = searchQ.toLowerCase();
    return s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q) || s.genre.toLowerCase().includes(q);
  }).filter(s => !playlist.songs.find(ps => ps.id === s.id)).slice(0, 30);

  return (
    <div style={{ maxWidth: "960px", margin: "0 auto", padding: "40px clamp(20px, 4vw, 48px) 100px" }}>
      {/* Back button */}
      <button onClick={onBack} style={{
        display: "flex", alignItems: "center", gap: "6px",
        background: "none", border: "none", cursor: "pointer",
        color: "rgba(255,255,255,0.55)", fontSize: "13px", fontWeight: "600",
        fontFamily: "inherit", marginBottom: "24px", transition: "color 0.2s",
        padding: 0,
      }}
      onMouseEnter={e => (e.currentTarget.style.color = "#fff")}
      onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.55)")}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>
        Back to Library
      </button>

      {/* Header */}
      <div style={{ display: "flex", gap: "28px", alignItems: "flex-start", marginBottom: "32px", flexWrap: "wrap" }}>
        <div style={{
          width: "160px", height: "160px", flexShrink: 0, borderRadius: "16px",
          background: `linear-gradient(135deg, ${playlist.coverColor}, ${playlist.coverColor}66)`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "4rem", boxShadow: `0 20px 60px ${playlist.coverColor}44`,
        }}>{playlist.coverEmoji}</div>

        <div style={{ flex: 1, minWidth: "200px" }}>
          <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "1px", color: "rgba(255,255,255,0.35)", textTransform: "uppercase", marginBottom: "8px" }}>Playlist</div>

          {editing ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" }}>
              <input value={editName} onChange={e => setEditName(e.target.value)} style={{
                background: "rgba(255,255,255,0.1)", border: "1px solid rgba(168,85,247,0.4)",
                borderRadius: "8px", padding: "8px 12px", color: "#fff",
                fontSize: "1.4rem", fontWeight: "800", fontFamily: "inherit", outline: "none",
              }} />
              <input value={editDesc} onChange={e => setEditDesc(e.target.value)} placeholder="Add description..." style={{
                background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: "8px", padding: "8px 12px", color: "#fff",
                fontSize: "13px", fontFamily: "inherit", outline: "none",
              }} />
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={handleSaveEdit} style={{
                  background: "linear-gradient(135deg, #a855f7, #ec4899)", color: "#fff",
                  border: "none", borderRadius: "99px", padding: "8px 18px",
                  cursor: "pointer", fontSize: "13px", fontWeight: "700", fontFamily: "inherit",
                }}>Save</button>
                <button onClick={() => setEditing(false)} style={{
                  background: "rgba(255,255,255,0.08)", color: "#fff",
                  border: "none", borderRadius: "99px", padding: "8px 18px",
                  cursor: "pointer", fontSize: "13px", fontFamily: "inherit",
                }}>Cancel</button>
              </div>
            </div>
          ) : (
            <>
              <h1 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", fontWeight: "900", letterSpacing: "-1px", marginBottom: "8px" }}>{playlist.name}</h1>
              {playlist.description && <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.5)", marginBottom: "8px" }}>{playlist.description}</p>}
            </>
          )}

          <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", marginBottom: "20px" }}>
            {playlist.songs.length} {playlist.songs.length === 1 ? "song" : "songs"}
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
            {playlist.songs.length > 0 && (
              <button onClick={() => play(playlist.songs[0], playlist.songs.slice(1))} style={{
                background: "linear-gradient(135deg, #a855f7, #ec4899)",
                color: "#fff", borderRadius: "99px", padding: "12px 28px",
                border: "none", cursor: "pointer", fontFamily: "inherit",
                fontSize: "14px", fontWeight: "700",
                display: "flex", alignItems: "center", gap: "8px",
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                Play All
              </button>
            )}
            <button onClick={() => setShowAddSongs(v => !v)} style={{
              background: "rgba(255,255,255,0.08)", color: "#fff",
              border: "1px solid rgba(255,255,255,0.12)", borderRadius: "99px", padding: "10px 20px",
              cursor: "pointer", fontFamily: "inherit", fontSize: "14px", fontWeight: "600",
              display: "flex", alignItems: "center", gap: "8px",
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13H13v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
              Add Songs
            </button>
            <button onClick={() => setEditing(true)} style={{
              background: "none", color: "rgba(255,255,255,0.55)", border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "99px", padding: "10px 16px",
              cursor: "pointer", fontFamily: "inherit", fontSize: "14px",
              display: "flex", alignItems: "center", gap: "6px",
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              Edit
            </button>
            <button onClick={() => onShare(playlist.name)} style={{
              background: "none", color: "rgba(255,255,255,0.55)", border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "99px", padding: "10px 16px",
              cursor: "pointer", fontFamily: "inherit", fontSize: "14px",
              display: "flex", alignItems: "center", gap: "6px",
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
              Share
            </button>
            <button onClick={handleDelete} style={{
              background: "none", color: "#f87171", border: "1px solid rgba(248,113,113,0.2)",
              borderRadius: "99px", padding: "10px 16px",
              cursor: "pointer", fontFamily: "inherit", fontSize: "14px",
            }}>Delete</button>
          </div>
        </div>
      </div>

      {/* Add Songs panel */}
      {showAddSongs && (
        <div style={{
          background: "rgba(22,22,31,0.95)", border: "1px solid rgba(168,85,247,0.2)",
          borderRadius: "16px", padding: "20px", marginBottom: "24px",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "14px" }}>
            <h3 style={{ fontSize: "15px", fontWeight: "700" }}>Add songs</h3>
            <button onClick={() => setShowAddSongs(false)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.5)", cursor: "pointer" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
            </button>
          </div>
          <input
            type="text" placeholder="Search songs to add..."
            value={searchQ} onChange={e => setSearchQ(e.target.value)}
            style={{
              width: "100%", padding: "10px 14px",
              background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "10px", color: "#fff", fontSize: "14px",
              outline: "none", fontFamily: "inherit", boxSizing: "border-box", marginBottom: "12px",
            }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: "4px", maxHeight: "280px", overflowY: "auto" }}>
            {filteredSongs.map(song => (
              <div key={song.id} style={{
                display: "flex", alignItems: "center", gap: "12px", padding: "8px 10px",
                borderRadius: "8px", cursor: "pointer", transition: "background 0.15s",
              }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
                <div style={{ width: "34px", height: "34px", borderRadius: "6px", background: `linear-gradient(135deg, ${song.color}, ${song.color}66)`, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "13px", fontWeight: "600", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.title}</div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>{song.artist}</div>
                </div>
                <button onClick={() => addToPlaylist(playlist.id, song)} style={{
                  background: "rgba(168,85,247,0.15)", border: "1px solid rgba(168,85,247,0.3)",
                  borderRadius: "99px", padding: "5px 12px",
                  color: "#a855f7", fontSize: "12px", fontWeight: "700",
                  cursor: "pointer", fontFamily: "inherit", flexShrink: 0,
                  transition: "all 0.15s",
                }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.3)"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "rgba(168,85,247,0.15)"}>
                  + Add
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Song list */}
      {playlist.songs.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: "3rem", marginBottom: "12px" }}>🎵</div>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "14px" }}>No songs yet — click "Add Songs" to get started</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {playlist.songs.map((song, i) => {
            const active = currentSong?.id === song.id;
            return (
              <div key={song.id} style={{
                display: "grid", gridTemplateColumns: "28px 1fr auto auto",
                gap: "12px", padding: "10px 12px", borderRadius: "10px",
                background: active ? "rgba(168,85,247,0.1)" : "transparent",
                cursor: "pointer", transition: "background 0.15s", alignItems: "center",
              }}
              onClick={() => active ? toggle() : play(song, playlist.songs.filter(x => x.id !== song.id))}>
                <span style={{ fontSize: "12px", color: active ? "#a855f7" : "rgba(255,255,255,0.3)", textAlign: "center" }}>
                  {active && isPlaying ? <svg width="12" height="12" viewBox="0 0 24 24" fill="#a855f7"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> : i + 1}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                  <div style={{ width: "38px", height: "38px", borderRadius: "8px", background: `linear-gradient(135deg, ${song.color}, ${song.color}66)`, flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "13px", fontWeight: "600", color: active ? "#a855f7" : "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.title}</div>
                    <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)" }}>{song.artist}</div>
                  </div>
                </div>
                <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>{song.duration}</span>
                <button onClick={e => { e.stopPropagation(); removeFromPlaylist(playlist.id, song.id); }} style={{
                  background: "none", border: "none", color: "rgba(255,255,255,0.3)",
                  cursor: "pointer", padding: "4px", display: "flex", alignItems: "center",
                  transition: "color 0.15s",
                }}
                onMouseEnter={e => (e.currentTarget.style.color = "#f87171")}
                onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.3)")}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
