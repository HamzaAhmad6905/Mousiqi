import type { Song } from "../data/songs";

export interface APIResult {
  externalId: string;
  source: "jiosaavn" | "deezer";
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  duration: string;
  imageUrl: string;
  streamUrl: string;
  streamable?: boolean;
  language: string;
  genre: string;
  color: string;
  year: number;
  lyricsId: string | null;
  hasLyrics: boolean;
}

export interface HomepageData {
  trending: Song[];
  newReleases: Song[];
  topArtists: Song[];
}

export interface ExploreData {
  urdu: Song[];
  pakistani: Song[];
  global: Song[];
}

const GENRE_COLORS: Record<string, string> = {
  Pop: "#a855f7", "Hip-Hop": "#f59e0b", "R&B": "#ec4899",
  Electronic: "#3b82f6", Rock: "#ef4444", Latin: "#10b981",
  Jazz: "#6366f1", Classical: "#8b5cf6", Bollywood: "#f97316",
  "K-Pop": "#06b6d4", Reggaeton: "#84cc16", "J-Pop": "#e879f9",
  Afropop: "#fbbf24", Indie: "#a78bfa",
};

function hashId(str: string): number {
  if (!str) return 0;
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) ^ str.charCodeAt(i)) | 0;
  return (Math.abs(h) >>> 0) + 900001; // unsigned, non-zero, large range
}

export function resultToSong(r: APIResult): Song {
  // Use externalId as primary key source; fall back to title+artist to avoid collisions
  const idSeed = r.externalId || `${r.title}__${r.artist}`;
  return {
    id: hashId(idSeed),
    externalId: r.externalId,
    title: r.title,
    artist: r.artist,
    album: r.album || r.artist,
    duration: r.duration || "3:00",
    durationSec: r.durationSec || 180,
    genre: r.genre,
    year: r.year || 2023,
    color: r.color || GENRE_COLORS[r.genre] || "#6366f1",
    plays: "–",
    streamUrl: r.streamUrl,
    streamable: r.streamable,
    imageUrl: r.imageUrl,
    isApiResult: true,
  };
}

async function fetchSongs(endpoint: string): Promise<Song[]> {
  try {
    const res = await fetch(endpoint);
    if (!res.ok) return [];
    const data = (await res.json()) as { results: APIResult[] };
    return (data.results ?? []).map(resultToSong);
  } catch {
    return [];
  }
}

export async function searchMusic(query: string, limit = 20): Promise<Song[]> {
  if (!query.trim()) return [];
  try {
    const res = await fetch(`/api/music/search?q=${encodeURIComponent(query)}&limit=${limit}`);
    if (!res.ok) return [];
    const data = (await res.json()) as { results: APIResult[] };
    return (data.results ?? [])
      .filter(r => r.streamUrl || r.streamable === false)
      .map(resultToSong);
  } catch {
    return [];
  }
}

export async function getMusicCharts(): Promise<Song[]> {
  return fetchSongs("/api/music/charts");
}

export async function getHomepageData(): Promise<HomepageData> {
  try {
    const res = await fetch("/api/music/homepage");
    if (!res.ok) return { trending: [], newReleases: [], topArtists: [] };
    const data = (await res.json()) as {
      trending: APIResult[];
      newReleases: APIResult[];
      topArtists: APIResult[];
    };
    return {
      trending: (data.trending ?? []).map(resultToSong),
      newReleases: (data.newReleases ?? []).map(resultToSong),
      topArtists: (data.topArtists ?? []).map(resultToSong),
    };
  } catch {
    return { trending: [], newReleases: [], topArtists: [] };
  }
}

/** Fix 2 — additional language/genre discovery rows */
export async function getUrduSongs(): Promise<Song[]> {
  return fetchSongs("/api/music/urdu");
}

export async function getPakistaniSongs(): Promise<Song[]> {
  return fetchSongs("/api/music/pakistani");
}

export async function getGlobalSongs(): Promise<Song[]> {
  return fetchSongs("/api/music/global");
}

export async function getExploreData(): Promise<ExploreData> {
  const [urdu, pakistani, global] = await Promise.all([
    getUrduSongs(),
    getPakistaniSongs(),
    getGlobalSongs(),
  ]);
  return { urdu, pakistani, global };
}

export async function getLyrics(lyricsId: string): Promise<string> {
  try {
    const res = await fetch(`/api/music/lyrics?id=${encodeURIComponent(lyricsId)}`);
    if (!res.ok) return "";
    const data = (await res.json()) as { lyrics: string };
    return data.lyrics ?? "";
  } catch {
    return "";
  }
}
