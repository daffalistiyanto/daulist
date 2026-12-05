"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { SessionProvider, useSession } from "next-auth/react";
import { DEFAULT_THEME } from "@/lib/constants";
import {
  deriveElevatedSurface,
  deriveMutedText,
  ensureContrastText,
  getContrastRatio,
  getReadableTextColor,
  hexWithAlpha,
} from "@/lib/color-utils";
import { ThemePreference, TrackItem } from "@/types/daulist";

const THEME_STORAGE_KEY = "daulist_theme_preference_v1";

interface ThemeContextValue {
  theme: ThemePreference;
  setTheme: (next: ThemePreference, persistToDb?: boolean) => void;
  resetTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: DEFAULT_THEME,
  setTheme: () => {},
  resetTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

function applyThemeCssVariables(theme: ThemePreference) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const safeText = ensureContrastText(theme.bgPrimary, theme.textPrimary, 4.5);
  const accentText = getReadableTextColor(theme.accentPrimary);
  const surface = theme.bgSurface || deriveElevatedSurface(theme.bgPrimary);
  const muted = theme.textMuted || deriveMutedText(theme.bgPrimary, safeText.color);
  const isLightBg = getContrastRatio(theme.bgPrimary, "#0F172A") > 7;

  root.style.setProperty("--bg-primary", theme.bgPrimary);
  root.style.setProperty("--bg-surface", surface);
  root.style.setProperty("--accent-primary", theme.accentPrimary);
  root.style.setProperty("--accent-text", accentText);
  root.style.setProperty("--text-primary", safeText.color);
  root.style.setProperty("--text-muted", muted);
  root.style.setProperty(
    "--border-subtle",
    isLightBg ? "rgba(15, 23, 42, 0.14)" : hexWithAlpha("#FFFFFF", 0.11)
  );
}

function ThemeController({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const [theme, setThemeState] = useState<ThemePreference>(DEFAULT_THEME);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved = localStorage.getItem(THEME_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as ThemePreference;
          if (parsed?.bgPrimary && parsed?.accentPrimary) {
            setThemeState(parsed);
            applyThemeCssVariables(parsed);
            return;
          }
        }
      } catch {
        // ignore invalid storage
      }
      applyThemeCssVariables(DEFAULT_THEME);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (status !== "authenticated") return;
    let active = true;
    fetch("/api/user/preferences")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { user?: { theme_preference?: ThemePreference | null } } | null) => {
        if (!active || !data?.user?.theme_preference) return;
        const dbTheme = data.user.theme_preference;
        if (dbTheme.bgPrimary && dbTheme.accentPrimary) {
          setThemeState(dbTheme);
          applyThemeCssVariables(dbTheme);
          localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(dbTheme));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [status]);

  const setTheme = useCallback(
    (next: ThemePreference, persistToDb = true) => {
      setThemeState(next);
      applyThemeCssVariables(next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      if (persistToDb && status === "authenticated") {
        fetch("/api/user/preferences", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ theme_preference: next }),
        }).catch(() => {});
      }
    },
    [status]
  );

  const resetTheme = useCallback(() => {
    setTheme(DEFAULT_THEME, true);
  }, [setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resetTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// ============================================================================
// Audio Preview Engine (Real 30s MP3 preview if available + WebAudio Synth fallback)
// ============================================================================

export interface ActivePreview {
  playlistId: string;
  playlistTitle: string;
  coverUrl: string;
  track: TrackItem;
}

interface AudioPreviewContextValue {
  active: ActivePreview | null;
  isPlaying: boolean;
  progress: number;
  playTrack: (item: ActivePreview) => void;
  togglePlayPause: () => void;
  stopPreview: () => void;
}

const AudioPreviewContext = createContext<AudioPreviewContextValue>({
  active: null,
  isPlaying: false,
  progress: 0,
  playTrack: () => {},
  togglePlayPause: () => {},
  stopPreview: () => {},
});

export function useAudioPreview() {
  return useContext(AudioPreviewContext);
}

function AudioPreviewController({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState<ActivePreview | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const synthCtxRef = useRef<AudioContext | null>(null);
  const synthGainRef = useRef<GainNode | null>(null);

  const stopSynth = useCallback(() => {
    if (synthGainRef.current && synthCtxRef.current) {
      try {
        synthGainRef.current.gain.exponentialRampToValueAtTime(
          0.0001,
          synthCtxRef.current.currentTime + 0.15
        );
      } catch {
        // ignore
      }
    }
    if (synthCtxRef.current) {
      const ctx = synthCtxRef.current;
      synthCtxRef.current = null;
      synthGainRef.current = null;
      setTimeout(() => {
        ctx.close().catch(() => {});
      }, 200);
    }
  }, []);

  const clearPlayback = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
    }
    stopSynth();
  }, [stopSynth]);

  useEffect(() => {
    return () => clearPlayback();
  }, [clearPlayback]);

  const startSynthAmbient = useCallback((seedText: string) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.35);
      master.connect(ctx.destination);

      let hash = 0;
      for (let i = 0; i < seedText.length; i++) {
        hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
      }
      const roots = [220, 246.94, 261.63, 293.66, 329.63];
      const root = roots[hash % roots.length];
      const chord = [root, root * 1.25, root * 1.5, root * 1.875];

      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        g.gain.setValueAtTime(0.22 / (i + 1), ctx.currentTime);
        osc.connect(g);
        g.connect(master);
        osc.start();
      });

      synthCtxRef.current = ctx;
      synthGainRef.current = master;
    } catch {
      // ignore WebAudio restrictions
    }
  }, []);

  const playTrack = useCallback(
    (item: ActivePreview) => {
      if (
        active?.playlistId === item.playlistId &&
        active?.track.number === item.track.number &&
        active?.track.title === item.track.title
      ) {
        if (isPlaying) {
          clearPlayback();
          setIsPlaying(false);
          return;
        }
      }

      clearPlayback();
      setActive(item);
      setProgress(0);
      setIsPlaying(true);

      if (item.track.previewUrl) {
        const audio = new Audio(item.track.previewUrl);
        audioRef.current = audio;
        audio.ontimeupdate = () => {
          if (audio.duration) {
            setProgress((audio.currentTime / audio.duration) * 100);
          }
        };
        audio.onended = () => {
          setIsPlaying(false);
          setProgress(100);
        };
        audio.play().catch(() => {
          startSynthAmbient(item.track.title);
        });
      } else {
        startSynthAmbient(`${item.track.title}-${item.track.artist}`);
        const started = Date.now();
        const durationMs = 30000;
        timerRef.current = window.setInterval(() => {
          const elapsed = Date.now() - started;
          const pct = Math.min(100, (elapsed / durationMs) * 100);
          setProgress(pct);
          if (pct >= 100) {
            clearPlayback();
            setIsPlaying(false);
          }
        }, 200);
      }
    },
    [active, clearPlayback, isPlaying, startSynthAmbient]
  );

  const togglePlayPause = useCallback(() => {
    if (!active) return;
    if (isPlaying) {
      clearPlayback();
      setIsPlaying(false);
    } else {
      playTrack(active);
    }
  }, [active, clearPlayback, isPlaying, playTrack]);

  const stopPreview = useCallback(() => {
    clearPlayback();
    setActive(null);
    setIsPlaying(false);
    setProgress(0);
  }, [clearPlayback]);

  return (
    <AudioPreviewContext.Provider
      value={{
        active,
        isPlaying,
        progress,
        playTrack,
        togglePlayPause,
        stopPreview,
      }}
    >
      {children}
    </AudioPreviewContext.Provider>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeController>
        <AudioPreviewController>{children}</AudioPreviewController>
      </ThemeController>
    </SessionProvider>
  );
}
