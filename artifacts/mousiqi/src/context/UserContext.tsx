import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import type { Song } from "../data/songs";

export interface Playlist {
  id: string;
  name: string;
  description: string;
  songs: Song[];
  coverColor: string;
  coverEmoji: string;
  createdAt: number;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  desc: string;
  earned: boolean;
  earnedAt?: number;
}

export interface User {
  name: string;
  email: string;
  avatarColor: string;
  initials: string;
}

interface UserContextValue {
  isLoggedIn: boolean;
  user: User | null;
  login: (name: string, email: string) => void;
  logout: () => void;

  playlists: Playlist[];
  createPlaylist: (name: string, description?: string) => Playlist;
  updatePlaylist: (id: string, updates: Partial<Pick<Playlist, "name" | "description" | "coverColor" | "coverEmoji">>) => void;
  deletePlaylist: (id: string) => void;
  addToPlaylist: (playlistId: string, song: Song) => void;
  removeFromPlaylist: (playlistId: string, songId: number) => void;

  history: Song[];
  addToHistory: (song: Song) => void;
  clearHistory: () => void;

  xp: number;
  level: number;
  streak: number;
  songsPlayed: number;
  addXP: (amount: number) => void;

  badges: Badge[];
  earnBadge: (id: string) => void;
}

const BADGE_DEFS: Badge[] = [
  { id: "first_play", name: "First Beat", icon: "🎵", desc: "Play your first song", earned: false },
  { id: "ten_songs", name: "Music Fan", icon: "🎧", desc: "Play 10 songs", earned: false },
  { id: "fifty_songs", name: "Audiophile", icon: "🔊", desc: "Play 50 songs", earned: false },
  { id: "hundred_songs", name: "Legend", icon: "🏆", desc: "Play 100 songs", earned: false },
  { id: "first_like", name: "Heartstrings", icon: "❤️", desc: "Like your first song", earned: false },
  { id: "first_playlist", name: "Curator", icon: "📋", desc: "Create your first playlist", earned: false },
  { id: "five_playlists", name: "DJ Mode", icon: "🎚️", desc: "Create 5 playlists", earned: false },
  { id: "night_owl", name: "Night Owl", icon: "🦉", desc: "Listen after midnight", earned: false },
  { id: "genre_hopper", name: "Genre Hopper", icon: "🌈", desc: "Listen to 5 different genres", earned: false },
  { id: "ai_user", name: "AI Native", icon: "🤖", desc: "Use the AI Mood DJ", earned: false },
  { id: "streak_7", name: "On Fire", icon: "🔥", desc: "7-day listening streak", earned: false },
  { id: "share_master", name: "Tastemaker", icon: "📢", desc: "Share a song or playlist", earned: false },
];

const AVATAR_COLORS = ["#a855f7", "#ec4899", "#06b6d4", "#10b981", "#f97316", "#6366f1", "#f59e0b"];

function levelFromXP(xp: number): number {
  if (xp < 100) return 1;
  if (xp < 300) return 2;
  if (xp < 600) return 3;
  if (xp < 1000) return 4;
  if (xp < 1500) return 5;
  if (xp < 2500) return 6;
  if (xp < 4000) return 7;
  if (xp < 6000) return 8;
  if (xp < 9000) return 9;
  return 10;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [history, setHistory] = useState<Song[]>([]);
  const [xp, setXP] = useState(0);
  const [songsPlayed, setSongsPlayed] = useState(0);
  const [streak, setStreak] = useState(3); // demo streak
  const [badges, setBadges] = useState<Badge[]>(BADGE_DEFS.map(b => ({ ...b })));

  const login = useCallback((name: string, email: string) => {
    const initials = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
    const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    setUser({ name, email, avatarColor, initials });
    setIsLoggedIn(true);
  }, []);

  const logout = useCallback(() => {
    setIsLoggedIn(false);
    setUser(null);
  }, []);

  const createPlaylist = useCallback((name: string, description = "") => {
    const colors = ["#a855f7", "#ec4899", "#06b6d4", "#10b981", "#f97316", "#f59e0b", "#8b5cf6"];
    const emojis = ["🎵", "🔥", "💜", "🌊", "⭐", "🎸", "🎹", "🎷", "🥁"];
    const playlist: Playlist = {
      id: `pl_${Date.now()}`,
      name, description, songs: [],
      coverColor: colors[Math.floor(Math.random() * colors.length)],
      coverEmoji: emojis[Math.floor(Math.random() * emojis.length)],
      createdAt: Date.now(),
    };
    setPlaylists(prev => [playlist, ...prev]);
    return playlist;
  }, []);

  const updatePlaylist = useCallback((id: string, updates: Partial<Pick<Playlist, "name" | "description" | "coverColor" | "coverEmoji">>) => {
    setPlaylists(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const deletePlaylist = useCallback((id: string) => {
    setPlaylists(prev => prev.filter(p => p.id !== id));
  }, []);

  const addToPlaylist = useCallback((playlistId: string, song: Song) => {
    setPlaylists(prev => prev.map(p => {
      if (p.id !== playlistId) return p;
      if (p.songs.find(s => s.id === song.id)) return p;
      return { ...p, songs: [...p.songs, song] };
    }));
  }, []);

  const removeFromPlaylist = useCallback((playlistId: string, songId: number) => {
    setPlaylists(prev => prev.map(p => {
      if (p.id !== playlistId) return p;
      return { ...p, songs: p.songs.filter(s => s.id !== songId) };
    }));
  }, []);

  const addToHistory = useCallback((song: Song) => {
    setHistory(prev => {
      const filtered = prev.filter(s => s.id !== song.id);
      return [song, ...filtered].slice(0, 100);
    });
    setSongsPlayed(prev => prev + 1);
    setXP(prev => prev + 5);
  }, []);

  const clearHistory = useCallback(() => setHistory([]), []);

  const addXP = useCallback((amount: number) => {
    setXP(prev => prev + amount);
  }, []);

  const earnBadge = useCallback((id: string) => {
    setBadges(prev => prev.map(b =>
      b.id === id && !b.earned ? { ...b, earned: true, earnedAt: Date.now() } : b
    ));
  }, []);

  const level = levelFromXP(xp);

  return (
    <UserContext.Provider value={{
      isLoggedIn, user, login, logout,
      playlists, createPlaylist, updatePlaylist, deletePlaylist,
      addToPlaylist, removeFromPlaylist,
      history, addToHistory, clearHistory,
      xp, level, streak, songsPlayed, addXP,
      badges, earnBadge,
    }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used inside UserProvider");
  return ctx;
};
