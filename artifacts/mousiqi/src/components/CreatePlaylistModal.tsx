import { useState } from "react";
import { useUser } from "../context/UserContext";

interface CreatePlaylistModalProps {
  onClose: () => void;
  onCreated?: (id: string) => void;
}

const EMOJIS = ["🎵", "🔥", "💜", "🌊", "⭐", "🎸", "🎹", "🎷", "🥁", "🎧", "🌙", "☀️", "💎", "🦋", "🌈", "🎉"];
const COLORS = ["#a855f7", "#ec4899", "#06b6d4", "#10b981", "#f97316", "#f59e0b", "#8b5cf6", "#ef4444", "#6366f1", "#3b82f6"];

export default function CreatePlaylistModal({ onClose, onCreated }: CreatePlaylistModalProps) {
  const { createPlaylist, earnBadge, playlists } = useUser();
  const [name, setName] = useState("My Playlist");
  const [description, setDescription] = useState("");
  const [selectedEmoji, setSelectedEmoji] = useState("🎵");
  const [selectedColor, setSelectedColor] = useState("#a855f7");

  const handleCreate = () => {
    if (!name.trim()) return;
    const pl = createPlaylist(name.trim(), description.trim());
    // update the cover manually since createPlaylist picks random
    earnBadge("first_playlist");
    if (playlists.length >= 4) earnBadge("five_playlists");
    onCreated?.(pl.id);
    onClose();
  };

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 2000,
      background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: "20px",
    }} onClick={onClose}>
      <div style={{
        background: "linear-gradient(180deg, #1a1025 0%, #0f0f1a 100%)",
        border: "1px solid rgba(168,85,247,0.2)",
        borderRadius: "24px", padding: "32px", width: "100%", maxWidth: "440px",
        boxShadow: "0 40px 80px rgba(0,0,0,0.6)",
        position: "relative",
      }} onClick={e => e.stopPropagation()}>
        <h2 style={{ fontSize: "20px", fontWeight: "800", marginBottom: "24px" }}>Create Playlist</h2>

        {/* Preview */}
        <div style={{ display: "flex", gap: "16px", alignItems: "center", marginBottom: "24px" }}>
          <div style={{
            width: "80px", height: "80px", borderRadius: "12px",
            background: `linear-gradient(135deg, ${selectedColor}, ${selectedColor}66)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "2.5rem", flexShrink: 0,
          }}>{selectedEmoji}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: "15px", fontWeight: "700", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name || "My Playlist"}</div>
            <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginTop: "4px" }}>{description || "No description"}</div>
          </div>
        </div>

        {/* Name */}
        <div style={{ marginBottom: "14px" }}>
          <label style={{ fontSize: "12px", fontWeight: "700", color: "rgba(255,255,255,0.45)", letterSpacing: "0.5px", display: "block", marginBottom: "6px" }}>PLAYLIST NAME</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} style={{
            width: "100%", padding: "12px 14px",
            background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "10px", color: "#fff", fontSize: "14px",
            outline: "none", fontFamily: "inherit", boxSizing: "border-box", transition: "border-color 0.2s",
          }}
          onFocus={e => (e.target as HTMLInputElement).style.borderColor = "rgba(168,85,247,0.6)"}
          onBlur={e => (e.target as HTMLInputElement).style.borderColor = "rgba(255,255,255,0.12)"} />
        </div>

        {/* Description */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ fontSize: "12px", fontWeight: "700", color: "rgba(255,255,255,0.45)", letterSpacing: "0.5px", display: "block", marginBottom: "6px" }}>DESCRIPTION (optional)</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} style={{
            width: "100%", padding: "12px 14px", resize: "none",
            background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "10px", color: "#fff", fontSize: "14px",
            outline: "none", fontFamily: "inherit", boxSizing: "border-box", transition: "border-color 0.2s",
          }}
          onFocus={e => (e.target as HTMLTextAreaElement).style.borderColor = "rgba(168,85,247,0.6)"}
          onBlur={e => (e.target as HTMLTextAreaElement).style.borderColor = "rgba(255,255,255,0.12)"} />
        </div>

        {/* Emoji picker */}
        <div style={{ marginBottom: "16px" }}>
          <label style={{ fontSize: "12px", fontWeight: "700", color: "rgba(255,255,255,0.45)", letterSpacing: "0.5px", display: "block", marginBottom: "8px" }}>COVER EMOJI</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {EMOJIS.map(em => (
              <button key={em} onClick={() => setSelectedEmoji(em)} style={{
                width: "36px", height: "36px", borderRadius: "8px", fontSize: "18px",
                background: selectedEmoji === em ? "rgba(168,85,247,0.3)" : "rgba(255,255,255,0.07)",
                border: selectedEmoji === em ? "1px solid rgba(168,85,247,0.6)" : "1px solid rgba(255,255,255,0.1)",
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.15s",
              }}>{em}</button>
            ))}
          </div>
        </div>

        {/* Color picker */}
        <div style={{ marginBottom: "24px" }}>
          <label style={{ fontSize: "12px", fontWeight: "700", color: "rgba(255,255,255,0.45)", letterSpacing: "0.5px", display: "block", marginBottom: "8px" }}>COVER COLOR</label>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {COLORS.map(c => (
              <button key={c} onClick={() => setSelectedColor(c)} style={{
                width: "28px", height: "28px", borderRadius: "50%",
                background: c, border: selectedColor === c ? "2px solid #fff" : "2px solid transparent",
                cursor: "pointer", transition: "transform 0.15s",
                outline: selectedColor === c ? `3px solid ${c}66` : "none",
                transform: selectedColor === c ? "scale(1.2)" : "scale(1)",
              }} />
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={onClose} style={{
            flex: 1, padding: "12px", borderRadius: "99px",
            background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)",
            color: "#fff", fontSize: "14px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit",
          }}>Cancel</button>
          <button onClick={handleCreate} disabled={!name.trim()} style={{
            flex: 2, padding: "12px", borderRadius: "99px",
            background: "linear-gradient(135deg, #a855f7, #ec4899)",
            border: "none", color: "#fff", fontSize: "14px", fontWeight: "700",
            cursor: name.trim() ? "pointer" : "not-allowed", fontFamily: "inherit",
            opacity: name.trim() ? 1 : 0.6,
          }}>Create Playlist</button>
        </div>

        <button onClick={onClose} style={{
          position: "absolute", top: "16px", right: "16px",
          background: "rgba(255,255,255,0.08)", border: "none",
          width: "32px", height: "32px", borderRadius: "50%",
          cursor: "pointer", color: "rgba(255,255,255,0.6)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
        </button>
      </div>
    </div>
  );
}
