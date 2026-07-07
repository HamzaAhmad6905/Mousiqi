import { useState, useEffect } from "react";

// Module-level artwork cache — persists across component renders
const artworkCache = new Map<string, string>();
const pending = new Map<string, Promise<string>>();

async function fetchFromItunes(artist: string, title: string): Promise<string> {
  const query = encodeURIComponent(`${artist} ${title}`);
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${query}&media=music&entity=song&limit=1&country=US`,
      { signal: AbortSignal.timeout(5000) }
    );
    const data = await res.json() as { results?: { artworkUrl100?: string }[] };
    const url100 = data.results?.[0]?.artworkUrl100;
    if (url100) {
      // Upscale from 100×100 to 600×600 for crisp display
      return url100.replace("100x100bb", "600x600bb");
    }
  } catch { /* Network or timeout — silent fallback */ }
  return "";
}

/**
 * Returns album artwork URL for a song.
 * - Uses `existingUrl` immediately if provided (admin override / songs.ts imageUrl).
 * - Otherwise fetches from iTunes Search API with a module-level cache so each
 *   artist+title pair is only requested once per session.
 */
export function useArtwork(
  artist: string,
  title: string,
  existingUrl?: string
): string {
  const [url, setUrl] = useState<string>(existingUrl || "");

  useEffect(() => {
    if (existingUrl) {
      setUrl(existingUrl);
      return;
    }

    const key = `${artist}||${title}`;

    if (artworkCache.has(key)) {
      setUrl(artworkCache.get(key)!);
      return;
    }

    // Deduplicate concurrent requests for the same song
    if (!pending.has(key)) {
      const promise = fetchFromItunes(artist, title).then(artwork => {
        artworkCache.set(key, artwork);
        pending.delete(key);
        return artwork;
      });
      pending.set(key, promise);
    }

    let mounted = true;
    pending.get(key)!.then(artwork => {
      if (mounted) setUrl(artwork);
    });
    return () => { mounted = false; };
  }, [artist, title, existingUrl]);

  return url;
}
