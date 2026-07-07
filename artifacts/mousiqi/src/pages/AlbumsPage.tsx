import { useState } from "react";
import { SONGS } from "../data/songs";
import type { Song } from "../data/songs";
import { usePlayer } from "../context/PlayerContext";
import { useUser } from "../context/UserContext";

interface AlbumDef {
  artist: string;
  artistEmoji: string;
  artistColor: string;
  isRising: boolean;
  genre: string;
  from: string;
  albums: { name: string; year: number; songs: Song[] }[];
}

function buildArtistAlbums(): AlbumDef[] {
  const knownArtists: Omit<AlbumDef, "albums">[] = [
    { artist: "Taylor Swift", artistEmoji: "🌟", artistColor: "#ec4899", isRising: false, genre: "Pop", from: "Pennsylvania, USA" },
    { artist: "The Weeknd", artistEmoji: "🌙", artistColor: "#a855f7", isRising: false, genre: "R&B / Pop", from: "Toronto, Canada" },
    { artist: "Billie Eilish", artistEmoji: "🖤", artistColor: "#10b981", isRising: false, genre: "Alt-Pop", from: "California, USA" },
    { artist: "Drake", artistEmoji: "💎", artistColor: "#f59e0b", isRising: false, genre: "Hip-Hop", from: "Toronto, Canada" },
    { artist: "Ariana Grande", artistEmoji: "🎤", artistColor: "#d946ef", isRising: false, genre: "Pop", from: "Florida, USA" },
    { artist: "Ed Sheeran", artistEmoji: "🎸", artistColor: "#f97316", isRising: false, genre: "Pop", from: "Suffolk, UK" },
    { artist: "Olivia Rodrigo", artistEmoji: "💜", artistColor: "#8b5cf6", isRising: false, genre: "Pop / Rock", from: "California, USA" },
    { artist: "Adele", artistEmoji: "🎶", artistColor: "#3b82f6", isRising: false, genre: "Soul / Pop", from: "London, UK" },
    { artist: "Harry Styles", artistEmoji: "🌈", artistColor: "#06b6d4", isRising: false, genre: "Pop / Rock", from: "England, UK" },
    { artist: "BTS", artistEmoji: "⭐", artistColor: "#a855f7", isRising: false, genre: "K-Pop", from: "Seoul, South Korea" },
    { artist: "BLACKPINK", artistEmoji: "🌸", artistColor: "#ec4899", isRising: false, genre: "K-Pop", from: "Seoul, South Korea" },
    { artist: "Kendrick Lamar", artistEmoji: "🔱", artistColor: "#ef4444", isRising: false, genre: "Hip-Hop", from: "California, USA" },
    { artist: "Dua Lipa", artistEmoji: "✨", artistColor: "#d946ef", isRising: false, genre: "Pop / Dance", from: "London, UK" },
    { artist: "Post Malone", artistEmoji: "🌹", artistColor: "#8b5cf6", isRising: false, genre: "Hip-Hop / Pop", from: "Texas, USA" },
    { artist: "Imagine Dragons", artistEmoji: "🐉", artistColor: "#ef4444", isRising: false, genre: "Rock / Pop", from: "Nevada, USA" },
    // Rising
    { artist: "Tyla", artistEmoji: "🌟", artistColor: "#10b981", isRising: true, genre: "Afrobeats / R&B", from: "South Africa" },
    { artist: "Noah Kahan", artistEmoji: "🍂", artistColor: "#f97316", isRising: true, genre: "Indie Folk", from: "Vermont, USA" },
    { artist: "Stephen Sanchez", artistEmoji: "🎸", artistColor: "#f59e0b", isRising: true, genre: "Pop", from: "California, USA" },
    { artist: "Conan Gray", artistEmoji: "💜", artistColor: "#6366f1", isRising: true, genre: "Indie Pop", from: "Texas, USA" },
    { artist: "Victoria Monét", artistEmoji: "👑", artistColor: "#d946ef", isRising: true, genre: "R&B", from: "California, USA" },
    { artist: "Tate McRae", artistEmoji: "✨", artistColor: "#f59e0b", isRising: true, genre: "Pop", from: "Canada" },
    { artist: "PinkPantheress", artistEmoji: "🎀", artistColor: "#ec4899", isRising: true, genre: "Pop / Electronic", from: "England, UK" },
  ];

  return knownArtists.map(a => {
    const allSongs = SONGS.filter(s =>
      s.artist.toLowerCase().includes(a.artist.toLowerCase()) ||
      (a.artist === "BTS" && s.artist.toLowerCase().includes("bts")) ||
      (a.artist === "BLACKPINK" && s.artist.toLowerCase().includes("blackpink"))
    );
    const albumMap = new Map<string, Song[]>();
    allSongs.forEach(s => {
      if (!albumMap.has(s.album)) albumMap.set(s.album, []);
      albumMap.get(s.album)!.push(s);
    });
    const albums = Array.from(albumMap.entries())
      .map(([name, songs]) => ({ name, year: Math.min(...songs.map(s => s.year)), songs }))
      .sort((a, b) => b.year - a.year);
    return { ...a, albums };
  }).filter(a => a.albums.length > 0);
}

const ALL_ARTISTS = buildArtistAlbums();

export default function AlbumsPage() {
  const [filter, setFilter] = useState<"all" | "known" | "rising">("all");
  const [selectedArtist, setSelectedArtist] = useState<AlbumDef | null>(null);
  const [selectedAlbumName, setSelectedAlbumName] = useState<string | null>(null);
  const { play, currentSong, isPlaying, toggle } = usePlayer();
  const { createPlaylist, addToPlaylist } = useUser();

  const displayed = ALL_ARTISTS.filter(a =>
    filter === "all" ? true : filter === "rising" ? a.isRising : !a.isRising
  );

  const selectedAlbum = selectedArtist?.albums.find(al => al.name === selectedAlbumName) ?? null;

  const handlePlayAlbum = (songs: Song[]) => {
    if (songs.length > 0) play(songs[0], songs.slice(1));
  };

  const handleSaveAlbum = (albumName: string, songs: Song[]) => {
    const pl = createPlaylist(albumName, `Album: ${albumName}`);
    songs.forEach(s => addToPlaylist(pl.id, s));
  };

  if (selectedArtist && selectedAlbum) {
    return (
      <div style={{ minHeight: "100%", background: "#0a0a0f" }}>
        {/* Album Detail */}
        <div style={{
          background: `linear-gradient(135deg, ${selectedArtist.artistColor}30, #0a0a0f)`,
          padding: "clamp(30px, 5vw, 60px) clamp(20px, 5vw, 60px) 40px",
        }}>
          <button onClick={() => setSelectedAlbumName(null)} style={{
            background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)",
            color: "rgba(255,255,255,0.7)", borderRadius: "8px", padding: "8px 16px",
            cursor: "pointer", fontFamily: "inherit", fontSize: "13px", fontWeight: "600",
            display: "flex", alignItems: "center", gap: "6px", marginBottom: "28px",
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
            Back to {selectedArtist.artist}
          </button>
          <div style={{ display: "flex", gap: "clamp(16px, 3vw, 32px)", alignItems: "flex-end", flexWrap: "wrap" }}>
            <div style={{
              width: "clamp(100px, 15vw, 160px)", height: "clamp(100px, 15vw, 160px)", borderRadius: "16px", flexShrink: 0,
              background: `linear-gradient(135deg, ${selectedArtist.artistColor}, ${selectedArtist.artistColor}44)`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "clamp(2rem, 5vw, 4rem)",
            }}>{selectedArtist.artistEmoji}</div>
            <div>
              <div style={{ fontSize: "11px", fontWeight: "700", color: "rgba(255,255,255,0.4)", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "8px" }}>ALBUM · {selectedAlbum.year}</div>
              <h1 style={{ fontSize: "clamp(1.5rem, 4vw, 2.5rem)", fontWeight: "900", letterSpacing: "-1px", marginBottom: "6px" }}>{selectedAlbum.name}</h1>
              <div style={{ fontSize: "14px", color: "rgba(255,255,255,0.6)", marginBottom: "20px" }}>{selectedArtist.artist} · {selectedAlbum.songs.length} songs</div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button onClick={() => handlePlayAlbum(selectedAlbum.songs)} style={{
                  background: "linear-gradient(135deg, #a855f7, #ec4899)", color: "#fff",
                  border: "none", borderRadius: "99px", padding: "12px 28px",
                  fontSize: "14px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit",
                  display: "flex", alignItems: "center", gap: "8px",
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                  Play Album
                </button>
                <button onClick={() => handleSaveAlbum(selectedAlbum.name, selectedAlbum.songs)} style={{
                  background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)",
                  color: "#fff", borderRadius: "99px", padding: "12px 24px",
                  fontSize: "14px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit",
                }}>
                  + Save to Library
                </button>
              </div>
            </div>
          </div>
        </div>
        <div style={{ padding: "8px clamp(20px, 5vw, 60px) 80px" }}>
          {selectedAlbum.songs.map((song, i) => {
            const active = currentSong?.id === song.id;
            return (
              <div key={song.externalId ?? song.id} onClick={() => active ? toggle() : play(song, selectedAlbum.songs.filter((_, j) => j !== i))}
                style={{
                  display: "grid", gridTemplateColumns: "28px 1fr auto", gap: "12px",
                  padding: "10px 14px", borderRadius: "10px", alignItems: "center",
                  background: active ? "rgba(168,85,247,0.12)" : "transparent",
                  cursor: "pointer", transition: "background 0.15s",
                }}
                onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)"; }}
                onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                <span style={{ fontSize: "12px", color: active ? "#a855f7" : "rgba(255,255,255,0.3)", textAlign: "center" }}>
                  {active && isPlaying
                    ? <svg width="12" height="12" viewBox="0 0 24 24" fill="#a855f7"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                    : i + 1}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                  <div style={{ width: "40px", height: "40px", borderRadius: "8px", background: `linear-gradient(135deg, ${song.color}, ${song.color}55)`, flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "14px", fontWeight: "600", color: active ? "#a855f7" : "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.title}</div>
                    <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)" }}>{song.plays} plays</div>
                  </div>
                </div>
                <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>{song.duration}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (selectedArtist) {
    return (
      <div style={{ minHeight: "100%", background: "#0a0a0f" }}>
        <div style={{
          background: `linear-gradient(135deg, ${selectedArtist.artistColor}25, #0a0a0f)`,
          padding: "clamp(30px, 5vw, 60px) clamp(20px, 5vw, 60px) 40px",
        }}>
          <button onClick={() => setSelectedArtist(null)} style={{
            background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)",
            color: "rgba(255,255,255,0.7)", borderRadius: "8px", padding: "8px 16px",
            cursor: "pointer", fontFamily: "inherit", fontSize: "13px", fontWeight: "600",
            display: "flex", alignItems: "center", gap: "6px", marginBottom: "28px",
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
            All Artists
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: "20px", marginBottom: "32px", flexWrap: "wrap" }}>
            <div style={{
              width: "80px", height: "80px", borderRadius: "50%", flexShrink: 0,
              background: `linear-gradient(135deg, ${selectedArtist.artistColor}, ${selectedArtist.artistColor}55)`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem",
            }}>{selectedArtist.artistEmoji}</div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                <h1 style={{ fontSize: "clamp(1.8rem, 4vw, 2.5rem)", fontWeight: "900", letterSpacing: "-1px" }}>{selectedArtist.artist}</h1>
                {selectedArtist.isRising && (
                  <span style={{ fontSize: "11px", fontWeight: "700", background: "linear-gradient(135deg, #a855f7, #ec4899)", borderRadius: "99px", padding: "3px 10px", color: "#fff" }}>RISING ⭐</span>
                )}
              </div>
              <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)" }}>{selectedArtist.genre} · {selectedArtist.from}</div>
              <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", marginTop: "4px" }}>{selectedArtist.albums.length} album{selectedArtist.albums.length !== 1 ? "s" : ""} · {selectedArtist.albums.reduce((s, a) => s + a.songs.length, 0)} tracks</div>
            </div>
          </div>
        </div>
        <div style={{ padding: "8px clamp(20px, 5vw, 60px) 80px" }}>
          <h2 style={{ fontSize: "1.3rem", fontWeight: "800", marginBottom: "20px", letterSpacing: "-0.5px" }}>Albums & Singles</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 200px), 1fr))", gap: "16px" }}>
            {selectedArtist.albums.map(album => (
              <div key={album.name}
                onClick={() => setSelectedAlbumName(album.name)}
                style={{
                  background: "rgba(22,22,31,0.8)", border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: "14px", padding: "14px", cursor: "pointer", transition: "all 0.2s",
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)";
                  (e.currentTarget as HTMLElement).style.borderColor = `${selectedArtist.artistColor}50`;
                  (e.currentTarget as HTMLElement).style.boxShadow = `0 12px 30px ${selectedArtist.artistColor}15`;
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.transform = "none";
                  (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.07)";
                  (e.currentTarget as HTMLElement).style.boxShadow = "none";
                }}>
                <div style={{
                  width: "100%", aspectRatio: "1", borderRadius: "10px", marginBottom: "12px",
                  background: `linear-gradient(135deg, ${selectedArtist.artistColor}, ${selectedArtist.artistColor}33)`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem",
                }}>{selectedArtist.artistEmoji}</div>
                <div style={{ fontSize: "13px", fontWeight: "700", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: "4px" }}>{album.name}</div>
                <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>{album.year} · {album.songs.length} track{album.songs.length !== 1 ? "s" : ""}</div>
                <button onClick={e => { e.stopPropagation(); handlePlayAlbum(album.songs); }} style={{
                  marginTop: "10px", width: "100%", padding: "8px", borderRadius: "8px",
                  background: `${selectedArtist.artistColor}20`, border: `1px solid ${selectedArtist.artistColor}40`,
                  color: selectedArtist.artistColor, fontSize: "12px", fontWeight: "700",
                  cursor: "pointer", fontFamily: "inherit",
                }}>▶ Play</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100%", background: "linear-gradient(180deg, #0d0814 0%, #0a0a0f 60%)" }}>
      {/* Header */}
      <div style={{
        position: "relative", overflow: "hidden",
        background: "linear-gradient(135deg, #0f1a2e 0%, #1a0533 50%, #0a0a0f 100%)",
        padding: "clamp(40px, 6vw, 80px) clamp(20px, 5vw, 60px) 60px",
      }}>
        <div style={{ position: "absolute", top: "-20%", right: "0", width: "clamp(200px, 40vw, 500px)", height: "clamp(200px, 40vw, 500px)", background: "radial-gradient(circle, rgba(236,72,153,0.2) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(236,72,153,0.12)", border: "1px solid rgba(236,72,153,0.3)", borderRadius: "99px", padding: "6px 16px", marginBottom: "20px" }}>
            <span style={{ fontSize: "16px" }}>💿</span>
            <span style={{ fontSize: "12px", fontWeight: "700", color: "#f9a8d4", letterSpacing: "1px" }}>ALBUMS</span>
          </div>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: "900", letterSpacing: "-1.5px", lineHeight: "1.1", marginBottom: "16px" }}>
            Artist{" "}
            <span style={{ background: "linear-gradient(135deg, #ec4899, #a855f7)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Albums</span>
          </h1>
          <p style={{ fontSize: "clamp(13px, 2vw, 15px)", color: "rgba(255,255,255,0.55)", lineHeight: "1.7", maxWidth: "500px" }}>
            Explore full discographies from legendary artists and rising talents. Every album, every track — all in one place.
          </p>
        </div>
      </div>

      <div style={{ padding: "0 clamp(20px, 5vw, 60px) 80px", paddingTop: "40px" }}>
        {/* Filter tabs */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "32px", flexWrap: "wrap" }}>
          {(["all", "known", "rising"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "9px 20px", borderRadius: "99px", fontSize: "13px", fontWeight: "700",
              background: filter === f ? "linear-gradient(135deg, #a855f7, #ec4899)" : "rgba(255,255,255,0.06)",
              border: filter === f ? "none" : "1px solid rgba(255,255,255,0.1)",
              color: filter === f ? "#fff" : "rgba(255,255,255,0.65)",
              cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
            }}>
              {f === "all" ? "All Artists" : f === "known" ? "⭐ Well-Known" : "🌱 Rising Stars"}
            </button>
          ))}
          <span style={{ marginLeft: "auto", fontSize: "13px", color: "rgba(255,255,255,0.35)", alignSelf: "center" }}>{displayed.length} artists</span>
        </div>

        {/* Artist grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 220px), 1fr))", gap: "16px" }}>
          {displayed.map(artist => (
            <div key={artist.artist}
              onClick={() => setSelectedArtist(artist)}
              style={{
                background: "rgba(22,22,31,0.8)", border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: "16px", padding: "20px", cursor: "pointer", transition: "all 0.2s",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)";
                (e.currentTarget as HTMLElement).style.borderColor = `${artist.artistColor}50`;
                (e.currentTarget as HTMLElement).style.boxShadow = `0 16px 40px ${artist.artistColor}15`;
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.transform = "none";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.07)";
                (e.currentTarget as HTMLElement).style.boxShadow = "none";
              }}>
              <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "14px" }}>
                <div style={{
                  width: "56px", height: "56px", borderRadius: "50%", flexShrink: 0,
                  background: `linear-gradient(135deg, ${artist.artistColor}, ${artist.artistColor}55)`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px",
                }}>{artist.artistEmoji}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "2px", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "14px", fontWeight: "700", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{artist.artist}</span>
                    {artist.isRising && <span style={{ fontSize: "9px", fontWeight: "800", background: "linear-gradient(135deg, #a855f7, #ec4899)", borderRadius: "99px", padding: "2px 6px", color: "#fff", flexShrink: 0 }}>RISING</span>}
                  </div>
                  <div style={{ fontSize: "11px", color: artist.artistColor, fontWeight: "600" }}>{artist.genre}</div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)" }}>{artist.from}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px", fontSize: "11px" }}>
                <span style={{ background: "rgba(255,255,255,0.07)", borderRadius: "6px", padding: "4px 8px", color: "rgba(255,255,255,0.6)" }}>
                  {artist.albums.length} album{artist.albums.length !== 1 ? "s" : ""}
                </span>
                <span style={{ background: "rgba(255,255,255,0.07)", borderRadius: "6px", padding: "4px 8px", color: "rgba(255,255,255,0.6)" }}>
                  {artist.albums.reduce((s, a) => s + a.songs.length, 0)} tracks
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
