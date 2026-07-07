import { useState, useEffect, useCallback } from "react";
import { SONGS as STATIC_SONGS } from "../data/songs";
import type { Song } from "../data/songs";

export interface SongsOverrides {
  overrides: Record<string, Partial<Song>>;
  deleted: number[];
  added: Song[];
}

/** Merge static songs.ts data with admin overrides from the server. */
export function mergeOverrides(base: Song[], data: SongsOverrides): Song[] {
  const deletedSet = new Set(data.deleted);
  return [
    ...base
      .filter(s => !deletedSet.has(s.id))
      .map(s => {
        const ov = data.overrides[String(s.id)];
        return ov ? { ...s, ...ov } : s;
      }),
    ...data.added,
  ];
}

/**
 * Returns the live song catalog — static data merged with any admin overrides.
 * Components using this hook will automatically reflect admin changes.
 */
export function useSongs(): { songs: Song[]; loading: boolean; refresh: () => void } {
  const [songs, setSongs] = useState<Song[]>(STATIC_SONGS);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(() => {
    setLoading(true);
    fetch("/api/songs/overrides")
      .then(r => r.ok ? r.json() as Promise<SongsOverrides> : null)
      .then(data => {
        if (data) setSongs(mergeOverrides(STATIC_SONGS, data));
      })
      .catch(() => { /* stay with static data on error */ })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { songs, loading, refresh };
}
