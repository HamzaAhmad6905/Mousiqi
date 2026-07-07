import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from "react";
import type { Song } from "../data/songs";
import { SONGS } from "../data/songs";
import { audioEngine } from "../audio/AudioEngine";

interface PlayerState {
  currentSong: Song | null;
  queue: Song[];
  isPlaying: boolean;
  progress: number;
  volume: number;
  isMuted: boolean;
  isShuffled: boolean;
  repeatMode: "none" | "one" | "all";
  likedSongs: Set<number>;
  smartDJActive: boolean;
  streamError: string | null;
}

interface PlayerContextValue extends PlayerState {
  play: (song: Song, queue?: Song[]) => void;
  pause: () => void;
  resume: () => void;
  toggle: (song?: Song) => void;
  next: () => void;
  prev: () => void;
  seek: (pct: number) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  toggleLike: (id: number) => void;
  isLiked: (id: number) => boolean;
  addToQueue: (song: Song) => void;
  removeFromQueue: (index: number) => void;
  moveQueueItem: (from: number, to: number) => void;
  clearQueue: () => void;
  toggleSmartDJ: () => void;
  clearStreamError: () => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

function getSmartDJSongs(currentSong: Song, exclude: number[]): Song[] {
  const genre = currentSong.genre;
  const sameGenre = SONGS.filter(s => s.genre === genre && !exclude.includes(s.id) && s.id !== currentSong.id);
  const otherGenre = SONGS.filter(s => s.genre !== genre && !exclude.includes(s.id) && s.id !== currentSong.id);
  const pool = sameGenre.length >= 5 ? sameGenre : [...sameGenre, ...otherGenre];
  return [...pool].sort(() => Math.random() - 0.5).slice(0, 8);
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [queue, setQueue] = useState<Song[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolumeState] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<"none" | "one" | "all">("none");
  const [likedSongs, setLikedSongs] = useState<Set<number>>(new Set());
  const [smartDJActive, setSmartDJActive] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef(0);
  const volumeRef = useRef(0.75);
  const mutedRef = useRef(false);
  const repeatRef = useRef<"none" | "one" | "all">("none");
  const queueRef = useRef<Song[]>([]);
  const smartDJRef = useRef(false);
  const currentSongRef = useRef<Song | null>(null);

  useEffect(() => { volumeRef.current = volume; }, [volume]);
  useEffect(() => { mutedRef.current = isMuted; }, [isMuted]);
  useEffect(() => { repeatRef.current = repeatMode; }, [repeatMode]);
  useEffect(() => { queueRef.current = queue; }, [queue]);
  useEffect(() => { smartDJRef.current = smartDJActive; }, [smartDJActive]);
  useEffect(() => { currentSongRef.current = currentSong; }, [currentSong]);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
  }, []);

  // Wire up AudioEngine error callback — placed after clearTimer so it can use intervalRef.
  // IMPORTANT: do NOT use clearTimer as dep (would cause "before init" error at top of provider).
  // Instead inline the timer stop using intervalRef directly.
  useEffect(() => {
    audioEngine.onStreamError = () => {
      // Stop the poll interval — without this, the timer would call handleSongEnd
      // and advance to queue[0], making every non-first song click play song[0].
      if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
      setIsPlaying(false);
      setStreamError("This song isn't available to stream");
    };
    return () => { audioEngine.onStreamError = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Called when a song naturally ends (from timer or stream ended event)
  const handleSongEnd = useCallback(() => {
    progressRef.current = 0;
    setProgress(0);
    const repeat = repeatRef.current;
    const song = currentSongRef.current;
    if (!song) return;

    if (repeat === "one") {
      if (song.streamUrl) {
        audioEngine.playStream(song.streamUrl, mutedRef.current ? 0 : volumeRef.current);
      } else {
        audioEngine.start(song.genre, song.id, mutedRef.current ? 0 : volumeRef.current);
      }
      return;
    }
    const q = queueRef.current;
    if (q.length === 0) {
      if (repeat === "all" && song) {
        if (song.streamUrl) {
          audioEngine.playStream(song.streamUrl, mutedRef.current ? 0 : volumeRef.current);
        } else {
          audioEngine.start(song.genre, song.id, mutedRef.current ? 0 : volumeRef.current);
        }
      } else if (smartDJRef.current && song) {
        const djSongs = getSmartDJSongs(song, [song.id]);
        setQueue(djSongs);
        queueRef.current = djSongs;
        const [nextSong, ...rest] = djSongs;
        setCurrentSong(nextSong);
        currentSongRef.current = nextSong;
        if (nextSong.streamUrl) {
          audioEngine.playStream(nextSong.streamUrl, mutedRef.current ? 0 : volumeRef.current);
        } else {
          audioEngine.start(nextSong.genre, nextSong.id, mutedRef.current ? 0 : volumeRef.current);
        }
        setQueue(rest);
        queueRef.current = rest;
      } else {
        audioEngine.stop();
        setIsPlaying(false);
      }
      return;
    }
    setQueue(prev => {
      const [next, ...rest] = prev;
      setCurrentSong(next);
      currentSongRef.current = next;
      progressRef.current = 0;
      if (next.streamUrl) {
        audioEngine.playStream(next.streamUrl, mutedRef.current ? 0 : volumeRef.current);
      } else {
        audioEngine.start(next.genre, next.id, mutedRef.current ? 0 : volumeRef.current);
      }
      queueRef.current = rest;
      return rest;
    });
  }, []);

  const startAudio = useCallback((song: Song, vol: number, muted: boolean) => {
    if (song.streamUrl) {
      audioEngine.playStream(song.streamUrl, muted ? 0 : vol);
    } else {
      audioEngine.stop();
      audioEngine.start(song.genre, song.id, muted ? 0 : vol);
    }
  }, []);

  const startTimer = useCallback((song: Song) => {
    clearTimer();
    if (song.streamUrl) {
      // Stream mode: poll audio element's currentTime
      intervalRef.current = setInterval(() => {
        if (audioEngine.isStreamEnded()) {
          clearTimer();
          handleSongEnd();
          return;
        }
        const ct = audioEngine.getStreamCurrentTime();
        const dur = song.durationSec > 0 ? song.durationSec : 180;
        const pct = Math.min(ct / dur, 1);
        progressRef.current = pct;
        setProgress(pct);
      }, 250);
    } else {
      // Synthesis mode: virtual timer increment
      intervalRef.current = setInterval(() => {
        progressRef.current += 1 / song.durationSec;
        if (progressRef.current >= 1) {
          clearTimer();
          handleSongEnd();
        } else {
          setProgress(progressRef.current);
        }
      }, 1000);
    }
  }, [clearTimer, handleSongEnd]);

  const updateMediaSession = useCallback((song: Song) => {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: song.title,
      artist: song.artist,
      album: song.album,
      artwork: song.imageUrl
        ? [{ src: song.imageUrl, sizes: "500x500", type: "image/jpeg" }]
        : [{ src: "/logo.png", sizes: "512x512", type: "image/png" }],
    });
  }, []);

  const play = useCallback((song: Song, newQueue: Song[] = []) => {
    clearTimer();
    progressRef.current = 0;
    setProgress(0);
    setCurrentSong(song);
    currentSongRef.current = song;
    const filteredQueue = newQueue.filter(s => s.id !== song.id);
    setQueue(filteredQueue);
    queueRef.current = filteredQueue;
    setIsPlaying(true);
    startAudio(song, volumeRef.current, mutedRef.current);
    startTimer(song);
    updateMediaSession(song);
  }, [clearTimer, startAudio, startTimer, updateMediaSession]);

  const pause = useCallback(() => {
    clearTimer();
    audioEngine.suspend();
    setIsPlaying(false);
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "paused";
  }, [clearTimer]);

  const resume = useCallback(() => {
    if (!currentSong) return;
    audioEngine.resume();
    setIsPlaying(true);
    startTimer(currentSong);
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "playing";
  }, [currentSong, startTimer]);

  const toggle = useCallback((song?: Song) => {
    if (song && currentSong?.id !== song.id) { play(song); return; }
    if (isPlaying) pause(); else resume();
  }, [currentSong, isPlaying, play, pause, resume]);

  const next = useCallback(() => {
    const q = queueRef.current;
    if (q.length === 0) {
      if (smartDJRef.current && currentSongRef.current) {
        const djSongs = getSmartDJSongs(currentSongRef.current, [currentSongRef.current.id]);
        const [nextSong, ...rest] = djSongs;
        clearTimer();
        progressRef.current = 0; setProgress(0);
        setCurrentSong(nextSong); currentSongRef.current = nextSong;
        setQueue(rest); queueRef.current = rest;
        setIsPlaying(true);
        startAudio(nextSong, volumeRef.current, mutedRef.current);
        startTimer(nextSong);
      } else {
        audioEngine.stop(); pause();
      }
      return;
    }
    const [nextSong, ...rest] = q;
    clearTimer();
    progressRef.current = 0; setProgress(0);
    setCurrentSong(nextSong); currentSongRef.current = nextSong;
    setQueue(rest); queueRef.current = rest;
    setIsPlaying(true);
    startAudio(nextSong, volumeRef.current, mutedRef.current);
    startTimer(nextSong);
  }, [clearTimer, pause, startAudio, startTimer]);

  const prev = useCallback(() => {
    if (!currentSong) return;
    progressRef.current = 0; setProgress(0);
    startAudio(currentSong, volumeRef.current, mutedRef.current);
    startTimer(currentSong);
  }, [currentSong, startAudio, startTimer]);

  const seek = useCallback((pct: number) => {
    const clamped = Math.max(0, Math.min(1, pct));
    progressRef.current = clamped;
    setProgress(clamped);
    if (currentSongRef.current?.streamUrl) {
      audioEngine.seekStream(clamped, currentSongRef.current.durationSec);
    }
  }, []);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setVolumeState(clamped);
    volumeRef.current = clamped;
    if (!mutedRef.current) audioEngine.setVolume(clamped);
    if (clamped === 0) setIsMuted(true);
    else if (isMuted) { setIsMuted(false); mutedRef.current = false; audioEngine.setVolume(clamped); }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      const next = !prev;
      mutedRef.current = next;
      audioEngine.setVolume(next ? 0 : volumeRef.current);
      return next;
    });
  }, []);

  const toggleShuffle = useCallback(() => setIsShuffled(prev => !prev), []);

  const cycleRepeat = useCallback(() => {
    setRepeatMode(prev => {
      const next = prev === "none" ? "all" : prev === "all" ? "one" : "none";
      repeatRef.current = next;
      return next;
    });
  }, []);

  const toggleLike = useCallback((id: number) => {
    setLikedSongs(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const isLiked = useCallback((id: number) => likedSongs.has(id), [likedSongs]);
  const addToQueue = useCallback((song: Song) => { setQueue(prev => { const n = [...prev, song]; queueRef.current = n; return n; }); }, []);
  const removeFromQueue = useCallback((index: number) => { setQueue(prev => { const n = prev.filter((_, i) => i !== index); queueRef.current = n; return n; }); }, []);
  const moveQueueItem = useCallback((from: number, to: number) => {
    setQueue(prev => {
      const n = [...prev];
      const [item] = n.splice(from, 1);
      n.splice(to, 0, item);
      queueRef.current = n;
      return n;
    });
  }, []);
  const clearQueue = useCallback(() => { setQueue([]); queueRef.current = []; }, []);
  const toggleSmartDJ = useCallback(() => {
    setSmartDJActive(prev => {
      const next = !prev;
      smartDJRef.current = next;
      if (next && currentSongRef.current && queueRef.current.length === 0) {
        const djSongs = getSmartDJSongs(currentSongRef.current, [currentSongRef.current.id]);
        setQueue(djSongs);
        queueRef.current = djSongs;
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.setActionHandler("play", () => {
      audioEngine.resume();
      setIsPlaying(true);
      if (currentSongRef.current) startTimer(currentSongRef.current);
      navigator.mediaSession.playbackState = "playing";
    });
    navigator.mediaSession.setActionHandler("pause", () => {
      clearTimer();
      audioEngine.suspend();
      setIsPlaying(false);
      navigator.mediaSession.playbackState = "paused";
    });
    navigator.mediaSession.setActionHandler("nexttrack", () => {
      const q = queueRef.current;
      if (q.length > 0) {
        const [nextSong, ...rest] = q;
        clearTimer(); progressRef.current = 0; setProgress(0);
        setCurrentSong(nextSong); currentSongRef.current = nextSong;
        setQueue(rest); queueRef.current = rest;
        setIsPlaying(true);
        startAudio(nextSong, volumeRef.current, mutedRef.current);
        startTimer(nextSong);
        updateMediaSession(nextSong);
      }
    });
    navigator.mediaSession.setActionHandler("previoustrack", () => {
      if (!currentSongRef.current) return;
      progressRef.current = 0; setProgress(0);
      startAudio(currentSongRef.current, volumeRef.current, mutedRef.current);
      startTimer(currentSongRef.current);
    });
  }, [clearTimer, startAudio, startTimer, updateMediaSession]);

  useEffect(() => () => { clearTimer(); audioEngine.stop(); }, [clearTimer]);

  const clearStreamError = useCallback(() => setStreamError(null), []);

  return (
    <PlayerContext.Provider value={{
      currentSong, queue, isPlaying, progress, volume, isMuted,
      isShuffled, repeatMode, likedSongs, smartDJActive, streamError,
      play, pause, resume, toggle, next, prev, seek,
      setVolume, toggleMute, toggleShuffle, cycleRepeat,
      toggleLike, isLiked,
      addToQueue, removeFromQueue, moveQueueItem, clearQueue, toggleSmartDJ,
      clearStreamError,
    }}>
      {children}
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used inside PlayerProvider");
  return ctx;
};
