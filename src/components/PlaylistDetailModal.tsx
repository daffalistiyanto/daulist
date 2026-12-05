"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  Clock,
  Disc3,
  ExternalLink,
  FileText,
  Heart,
  ListMusic,
  Lock,
  Pause,
  Play,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { PlaylistDTO, TrackItem } from "@/types/daulist";
import { getDeterministicGlowColor, hexWithAlpha } from "@/lib/color-utils";
import { useAudioPreview } from "@/components/Providers";

interface PlaylistDetailModalProps {
  playlist: PlaylistDTO | null;
  isGuest: boolean;
  onClose: () => void;
  onToggleFavorite: (playlist: PlaylistDTO) => void;
  onPlayInteraction: (playlist: PlaylistDTO) => void;
}

function parseDurationToSeconds(dur: string): number {
  const parts = dur.split(":").map((n) => parseInt(n, 10));
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 210;
}

function formatTotalDuration(tracks: TrackItem[]): string {
  const totalSeconds = tracks.reduce(
    (sum, t) => sum + parseDurationToSeconds(t.duration),
    0
  );
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  if (hours > 0) return `${hours} jam ${mins} mnt`;
  return `${mins} menit`;
}

function extractSpotifyEmbedUrl(spotifyUrl: string): string | null {
  const m = spotifyUrl.match(/playlist\/([a-zA-Z0-9]+)/);
  if (!m) return null;
  return `https://open.spotify.com/embed/playlist/${m[1]}?utm_source=generator&theme=0`;
}

export function PlaylistDetailModal({
  playlist,
  isGuest,
  onClose,
  onToggleFavorite,
  onPlayInteraction,
}: PlaylistDetailModalProps) {
  const [activeSubTab, setActiveSubTab] = useState<"tracks" | "story">("tracks");
  const [showSpotifyEmbed, setShowSpotifyEmbed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [glowColor, setGlowColor] = useState<string>(() =>
    playlist ? getDeterministicGlowColor(playlist.id + playlist.title) : "#F4B400"
  );

  const { active, isPlaying, playTrack } = useAudioPreview();

  useEffect(() => {
    if (!playlist) return;
    let activeImg = true;
    // Extract dominant color from cover poster when CORS permits
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = playlist.cover_image_url;
    img.onload = () => {
      if (!activeImg) return;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 16, 16);
        const data = ctx.getImageData(0, 0, 16, 16).data;
        let r = 0,
          g = 0,
          b = 0,
          count = 0;
        for (let i = 0; i < data.length; i += 4) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          count++;
        }
        if (count > 0) {
          const hex = `#${[r / count, g / count, b / count]
            .map((v) => Math.round(v).toString(16).padStart(2, "0"))
            .join("")}`;
          setGlowColor(hex);
        }
      } catch {
        // Fallback already set
      }
    };
    return () => {
      activeImg = false;
    };
  }, [playlist]);

  const totalDuration = useMemo(
    () => (playlist ? formatTotalDuration(playlist.tracks) : ""),
    [playlist]
  );

  const embedUrl = useMemo(
    () => (playlist ? extractSpotifyEmbedUrl(playlist.spotify_url) : null),
    [playlist]
  );

  if (!playlist) return null;

  const handleShare = async () => {
    const shareTarget = `${window.location.origin}/?playlist=${playlist.id}`;
    try {
      await navigator.clipboard.writeText(shareTarget);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleTrackClick = (track: TrackItem) => {
    onPlayInteraction(playlist);
    playTrack({
      playlistId: playlist.id,
      playlistTitle: playlist.title,
      coverUrl: playlist.cover_image_url,
      track,
    });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 lg:p-6 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ duration: 0.25 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl max-h-[92vh] rounded-t-3xl sm:rounded-3xl border overflow-hidden flex flex-col shadow-2xl"
          style={{
            backgroundColor: "var(--bg-primary)",
            borderColor: "var(--border-subtle)",
          }}
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail playlist"
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Scrollable Body */}
          <div className="overflow-y-auto flex-1">
            {/* Spotify-Style Playlist Header with Dynamic Ambient Glow */}
            <div
              className="relative p-5 sm:p-8 pt-10 sm:pt-8"
              style={{
                background: `linear-gradient(180deg, ${hexWithAlpha(
                  glowColor,
                  0.45
                )} 0%, ${hexWithAlpha(glowColor, 0.14)} 60%, transparent 100%)`,
              }}
            >
              <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-end">
                {/* High-Res Album Poster */}
                <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-2xl overflow-hidden shadow-2xl shrink-0 ring-1 ring-white/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={playlist.cover_image_url}
                    alt={playlist.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Metadata */}
                <div className="flex-1 text-center sm:text-left min-w-0">
                  <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap mb-2">
                    <span
                      className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full"
                      style={{
                        backgroundColor: "var(--accent-primary)",
                        color: "var(--accent-text)",
                      }}
                    >
                      {playlist.genre}
                    </span>
                    {playlist.matchScore && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/15 text-white">
                        <Sparkles className="w-3.5 h-3.5" />
                        {playlist.matchScore}% Cocok Vibe-mu
                      </span>
                    )}
                  </div>

                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                    {playlist.title}
                  </h2>

                  <div
                    className="mt-3 flex items-center justify-center sm:justify-start gap-2.5 flex-wrap text-xs sm:text-sm"
                    style={{ color: "var(--text-muted)" }}
                  >
                    <div className="flex items-center gap-2 font-bold text-[var(--text-primary)]">
                      {playlist.author.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={playlist.author.avatar_url}
                          alt={playlist.author.username}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                      ) : (
                        <Disc3 className="w-5 h-5" />
                      )}
                      <span>{playlist.author.username}</span>
                    </div>
                    <span>•</span>
                    <span>{playlist.tracks.length} lagu</span>
                    <span>•</span>
                    <span>{totalDuration}</span>
                    <span>•</span>
                    <span>{playlist.likes_count} favorit</span>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-5 flex items-center justify-center sm:justify-start gap-2.5 flex-wrap">
                    <a
                      href={playlist.spotify_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onPlayInteraction(playlist)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-lg transition-transform hover:scale-[1.03] active:scale-95"
                      style={{
                        backgroundColor: "#1DB954",
                        color: "#081C0E",
                      }}
                    >
                      <ExternalLink className="w-4 h-4" />
                      Buka di Spotify
                    </a>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(playlist)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold border transition-all hover:scale-[1.03] cursor-pointer"
                      style={{
                        backgroundColor: playlist.isFavorited
                          ? "var(--accent-primary)"
                          : "var(--bg-surface)",
                        color: playlist.isFavorited
                          ? "var(--accent-text)"
                          : "var(--text-primary)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          playlist.isFavorited ? "fill-current" : ""
                        }`}
                      />
                      {playlist.isFavorited ? "Tersimpan" : "Simpan Favorit"}
                      {isGuest && <Lock className="w-3.5 h-3.5 opacity-75" />}
                    </button>

                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all hover:bg-white/10 cursor-pointer"
                      style={{
                        backgroundColor: "var(--bg-surface)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" />
                          <span>Link Disalin!</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-4 h-4" />
                          <span>Bagikan Link</span>
                        </>
                      )}
                    </button>

                    {embedUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowSpotifyEmbed((p) => !p);
                          onPlayInteraction(playlist);
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all hover:bg-white/10 cursor-pointer"
                        style={{
                          backgroundColor: showSpotifyEmbed
                            ? "var(--accent-primary)"
                            : "var(--bg-surface)",
                          color: showSpotifyEmbed
                            ? "var(--accent-text)"
                            : "var(--text-primary)",
                          borderColor: "var(--border-subtle)",
                        }}
                      >
                        <Disc3 className="w-4 h-4" />
                        <span>{showSpotifyEmbed ? "Tutup Embed" : "Embed Player"}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Optional Inline Spotify Embed Player */}
            {showSpotifyEmbed && embedUrl && (
              <div className="px-5 sm:px-8 pb-4">
                <iframe
                  title={`Spotify Player ${playlist.title}`}
                  src={embedUrl}
                  width="100%"
                  height="152"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  className="rounded-2xl border border-white/10"
                />
              </div>
            )}

            {/* Menu / Tab Selector: Tracklist vs Deskripsi Cerita */}
            <div className="px-5 sm:px-8 pb-8">
              {/* Creator Description Highlight Box */}
              <div
                className="mb-5 rounded-2xl p-4 border"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                  <span
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{ color: "var(--accent-primary)" }}
                  >
                    Cerita Kurator
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {playlist.vibe_tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-medium px-2.5 py-0.5 rounded-full border"
                        style={{
                          borderColor: "var(--border-subtle)",
                          color: "var(--text-muted)",
                        }}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-sm leading-relaxed">{playlist.description}</p>
              </div>

              {/* Sub-Navigation Tabs */}
              <div
                className="flex items-center gap-2 border-b mb-4 pb-2"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <button
                  type="button"
                  onClick={() => setActiveSubTab("tracks")}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer"
                  style={{
                    backgroundColor:
                      activeSubTab === "tracks"
                        ? "var(--accent-primary)"
                        : "transparent",
                    color:
                      activeSubTab === "tracks"
                        ? "var(--accent-text)"
                        : "var(--text-muted)",
                  }}
                >
                  <ListMusic className="w-4 h-4" />
                  Daftar Urutan Lagu ({playlist.tracks.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubTab("story")}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer"
                  style={{
                    backgroundColor:
                      activeSubTab === "story"
                        ? "var(--accent-primary)"
                        : "transparent",
                    color:
                      activeSubTab === "story"
                        ? "var(--accent-text)"
                        : "var(--text-muted)",
                  }}
                >
                  <FileText className="w-4 h-4" />
                  Detail & Inspirasi Playlist
                </button>
              </div>

              {activeSubTab === "tracks" ? (
                <div
                  className="rounded-2xl border overflow-hidden"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  {/* Spotify Table Header */}
                  <div
                    className="grid grid-cols-[40px_1fr_64px] md:grid-cols-[48px_1.5fr_1fr_76px] gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-wider border-b"
                    style={{
                      color: "var(--text-muted)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    <div className="text-center">#</div>
                    <div>Judul Lagu & Artis</div>
                    <div className="hidden md:block">Album</div>
                    <div className="flex items-center justify-end">
                      <Clock className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Track Rows */}
                  <div className="divide-y divide-white/5">
                    {playlist.tracks.map((track) => {
                      const isThisTrack =
                        active?.playlistId === playlist.id &&
                        active?.track.number === track.number &&
                        active?.track.title === track.title;
                      const isThisPlaying = isThisTrack && isPlaying;

                      return (
                        <div
                          key={`${track.number}-${track.title}`}
                          onClick={() => handleTrackClick(track)}
                          className="group grid grid-cols-[40px_1fr_64px] md:grid-cols-[48px_1.5fr_1fr_76px] gap-3 items-center px-4 py-3 transition-colors hover:bg-white/10 cursor-pointer"
                        >
                          {/* # / Play / Equalizer */}
                          <div className="flex items-center justify-center">
                            {isThisPlaying ? (
                              <div className="flex items-end gap-0.5 h-4">
                                <span
                                  className="w-1 rounded-full eq-bar-1"
                                  style={{
                                    backgroundColor: "var(--accent-primary)",
                                  }}
                                />
                                <span
                                  className="w-1 rounded-full eq-bar-2"
                                  style={{
                                    backgroundColor: "var(--accent-primary)",
                                  }}
                                />
                                <span
                                  className="w-1 rounded-full eq-bar-3"
                                  style={{
                                    backgroundColor: "var(--accent-primary)",
                                  }}
                                />
                              </div>
                            ) : (
                              <>
                                <span
                                  className="text-xs font-mono group-hover:hidden"
                                  style={{
                                    color: isThisTrack
                                      ? "var(--accent-primary)"
                                      : "var(--text-muted)",
                                  }}
                                >
                                  {track.number}
                                </span>
                                <span
                                  className="hidden group-hover:inline-flex"
                                  style={{ color: "var(--accent-primary)" }}
                                >
                                  {isThisPlaying ? (
                                    <Pause className="w-4 h-4 fill-current" />
                                  ) : (
                                    <Play className="w-4 h-4 fill-current" />
                                  )}
                                </span>
                              </>
                            )}
                          </div>

                          {/* Cover Mini + Title & Artist */}
                          <div className="flex items-center gap-3 min-w-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={track.coverUrl || playlist.cover_image_url}
                              alt={track.title}
                              className="w-10 h-10 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div
                                className="text-sm font-semibold truncate"
                                style={{
                                  color: isThisTrack
                                    ? "var(--accent-primary)"
                                    : "var(--text-primary)",
                                }}
                              >
                                {track.title}
                              </div>
                              <div
                                className="text-xs truncate"
                                style={{ color: "var(--text-muted)" }}
                              >
                                {track.artist}
                              </div>
                            </div>
                          </div>

                          {/* Album */}
                          <div
                            className="hidden md:block text-xs truncate"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {track.album}
                          </div>

                          {/* Duration */}
                          <div
                            className="text-xs font-mono text-right"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {track.duration}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div
                  className="rounded-2xl border p-6 space-y-4"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  <h4 className="text-base font-bold">
                    Tentang Kurasi & Suasana Playlist
                  </h4>
                  <p className="text-sm leading-relaxed">
                    {playlist.description}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    <div
                      className="rounded-xl p-3.5 border"
                      style={{
                        backgroundColor: "var(--bg-primary)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <div
                        className="text-[11px] uppercase font-bold"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Genre Utama
                      </div>
                      <div className="text-sm font-bold mt-1">
                        {playlist.genre}
                      </div>
                    </div>
                    <div
                      className="rounded-xl p-3.5 border"
                      style={{
                        backgroundColor: "var(--bg-primary)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <div
                        className="text-[11px] uppercase font-bold"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Total Durasi
                      </div>
                      <div className="text-sm font-bold mt-1">
                        {totalDuration} ({playlist.tracks.length} lagu)
                      </div>
                    </div>
                    <div
                      className="rounded-xl p-3.5 border"
                      style={{
                        backgroundColor: "var(--bg-primary)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <div
                        className="text-[11px] uppercase font-bold"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Dikurasi Oleh
                      </div>
                      <div className="text-sm font-bold mt-1">
                        {playlist.author.username}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
