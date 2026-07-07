import { useState } from "react";
import { useUser } from "../context/UserContext";

interface ShareModalProps {
  title: string;
  artist?: string;
  onClose: () => void;
}

export default function ShareModal({ title, artist, onClose }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const { earnBadge } = useUser();

  const shareText = artist ? `🎵 Listening to "${title}" by ${artist} on Mousiqi` : `🎵 Check out "${title}" on Mousiqi`;
  const shareUrl = `https://mousiqi.app`;
  const fullText = `${shareText} — ${shareUrl}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      earnBadge("share_master");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShare = (platform: string) => {
    earnBadge("share_master");
    const encoded = encodeURIComponent(shareText);
    const url = encodeURIComponent(shareUrl);
    const urls: Record<string, string> = {
      whatsapp: `https://wa.me/?text=${encoded}%20${url}`,
      twitter: `https://twitter.com/intent/tweet?text=${encoded}&url=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
    };
    if (urls[platform]) window.open(urls[platform], "_blank", "width=600,height=400");
  };

  const SHARE_OPTIONS = [
    {
      id: "copy",
      label: copied ? "Copied!" : "Copy Link",
      icon: copied ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#10b981"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
      ),
      color: copied ? "#10b981" : "#6366f1",
      action: handleCopy,
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#25D366">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
          <path d="M12 0C5.373 0 0 5.373 0 12c0 2.07.534 4.012 1.475 5.7L0 24l6.458-1.448A11.954 11.954 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.859 0-3.586-.5-5.07-1.37l-.363-.217-3.832.859.875-3.725-.237-.38A9.96 9.96 0 0 1 2 12c0-5.514 4.486-10 10-10s10 4.486 10 10-4.486 10-10 10z"/>
        </svg>
      ),
      color: "#25D366",
      action: () => handleShare("whatsapp"),
    },
    {
      id: "twitter",
      label: "X / Twitter",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L2.25 2.25h6.938l4.279 5.655L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"/>
        </svg>
      ),
      color: "#1a1a2e",
      action: () => handleShare("twitter"),
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#0A66C2">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
        </svg>
      ),
      color: "#0A66C2",
      action: () => handleShare("linkedin"),
    },
  ];

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 2000,
      background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: "20px",
    }} onClick={onClose}>
      <div style={{
        background: "linear-gradient(180deg, #1a1025 0%, #0f0f1a 100%)",
        border: "1px solid rgba(168,85,247,0.2)",
        borderRadius: "24px", padding: "32px", width: "100%", maxWidth: "400px",
        boxShadow: "0 40px 80px rgba(0,0,0,0.6)",
        position: "relative",
      }} onClick={e => e.stopPropagation()}>
        <h2 style={{ fontSize: "18px", fontWeight: "800", marginBottom: "6px" }}>Share</h2>
        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)", marginBottom: "24px" }}>
          {artist ? `"${title}" by ${artist}` : `"${title}"`}
        </p>

        {/* Link preview */}
        <div style={{
          background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "12px", padding: "12px 14px", marginBottom: "20px",
          display: "flex", alignItems: "center", gap: "10px",
        }}>
          <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{fullText}</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          {SHARE_OPTIONS.map(opt => (
            <button key={opt.id} onClick={opt.action} style={{
              display: "flex", alignItems: "center", gap: "10px",
              background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "12px", padding: "13px 16px",
              cursor: "pointer", fontFamily: "inherit", color: "#fff",
              fontSize: "13px", fontWeight: "600", transition: "all 0.15s",
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.12)";
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.2)";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)";
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.1)";
            }}>
              {opt.icon}
              {opt.label}
            </button>
          ))}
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
