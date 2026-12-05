"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Disc3,
  Heart,
  ImagePlus,
  Link2,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import { SUGGESTED_VIBE_TAGS, UPLOAD_GENRES } from "@/lib/constants";
import { PlaylistDTO, TrackItem } from "@/types/daulist";

interface UploadPlaylistModalProps {
  isOpen: boolean;
  editingPlaylist?: PlaylistDTO | null;
  authorName: string;
  authorAvatar?: string | null;
  onClose: () => void;
  onSaved: (playlist: PlaylistDTO, isEdit: boolean) => void;
}

const DEFAULT_COVER =
  "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=85";

export function UploadPlaylistModal({
  isOpen,
  editingPlaylist,
  authorName,
  authorAvatar,
  onClose,
  onSaved,
}: UploadPlaylistModalProps) {
  const [spotifyUrl, setSpotifyUrl] = useState(
    () => editingPlaylist?.spotify_url ?? ""
  );
  const [title, setTitle] = useState(() => editingPlaylist?.title ?? "");
  const [genre, setGenre] = useState<string>(
    () => editingPlaylist?.genre ?? UPLOAD_GENRES[0]
  );
  const [vibeTags, setVibeTags] = useState<string[]>(
    () => editingPlaylist?.vibe_tags ?? ["Chill"]
  );
  const [customTag, setCustomTag] = useState("");
  const [description, setDescription] = useState(
    () => editingPlaylist?.description ?? ""
  );
  const [coverUrl, setCoverUrl] = useState(
    () => editingPlaylist?.cover_image_url ?? DEFAULT_COVER
  );
  const [tracks, setTracks] = useState<TrackItem[]>(() =>
    editingPlaylist && editingPlaylist.tracks.length > 0
      ? editingPlaylist.tracks
      : [
          {
            number: 1,
            title: "",
            artist: "",
            album: "",
            duration: "03:30",
          },
        ]
  );

  const [fetchingSpotify, setFetchingSpotify] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFetchSpotify = async () => {
    setError(null);
    setStatusMessage(null);
    if (!spotifyUrl.trim()) {
      setError("Masukkan link playlist Spotify terlebih dahulu.");
      return;
    }

    setFetchingSpotify(true);
    try {
      const res = await fetch("/api/spotify/metadata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: spotifyUrl.trim() }),
      });
      const data = (await res.json()) as {
        error?: string;
        title?: string;
        description?: string;
        cover_image_url?: string;
        tracks?: TrackItem[];
        spotify_url?: string;
      };

      if (!res.ok) {
        setError(data.error || "Gagal mengambil metadata Spotify.");
        return;
      }

      if (data.spotify_url) setSpotifyUrl(data.spotify_url);
      if (data.title) setTitle(data.title);
      if (data.description) setDescription(data.description);
      if (data.cover_image_url) setCoverUrl(data.cover_image_url);
      if (Array.isArray(data.tracks) && data.tracks.length > 0) {
        setTracks(data.tracks);
      }

      setStatusMessage(
        `Berhasil menarik ${data.tracks?.length || 0} lagu & cover dari Spotify!`
      );
    } catch {
      setError("Terjadi gangguan jaringan saat mengambil metadata Spotify.");
    } finally {
      setFetchingSpotify(false);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "Gagal mengunggah poster.");
        return;
      }
      setCoverUrl(data.url);
      setStatusMessage("Poster kustom berhasil diunggah!");
    } catch {
      setError("Gagal mengunggah gambar poster.");
    } finally {
      setUploadingCover(false);
    }
  };

  const toggleTag = (tag: string) => {
    setVibeTags((prev) =>
      prev.includes(tag)
        ? prev.filter((t) => t !== tag)
        : prev.length < 6
          ? [...prev, tag]
          : prev
    );
  };

  const handleAddCustomTag = () => {
    const clean = customTag.trim().replace(/^#/, "");
    if (!clean) return;
    if (!vibeTags.includes(clean) && vibeTags.length < 6) {
      setVibeTags((prev) => [...prev, clean]);
    }
    setCustomTag("");
  };

  const handleTrackChange = (
    idx: number,
    field: keyof TrackItem,
    val: string
  ) => {
    setTracks((prev) =>
      prev.map((t, i) => (i === idx ? { ...t, [field]: val } : t))
    );
  };

  const handleAddTrack = () => {
    setTracks((prev) => [
      ...prev,
      {
        number: prev.length + 1,
        title: "",
        artist: "",
        album: title || "Single",
        duration: "03:30",
      },
    ]);
  };

  const handleRemoveTrack = (idx: number) => {
    setTracks((prev) =>
      prev
        .filter((_, i) => i !== idx)
        .map((t, i) => ({ ...t, number: i + 1 }))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!spotifyUrl.trim() || !title.trim()) {
      setError("Link Spotify dan Judul Playlist wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const validTracks = tracks
        .filter((t) => t.title.trim())
        .map((t, idx) => ({
          ...t,
          number: idx + 1,
          artist: t.artist.trim() || "Unknown Artist",
          album: t.album.trim() || title.trim(),
          duration: t.duration.trim() || "03:30",
        }));

      const endpoint = editingPlaylist
        ? `/api/playlists/${editingPlaylist.id}`
        : "/api/playlists";
      const method = editingPlaylist ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spotify_url: spotifyUrl.trim(),
          title: title.trim(),
          genre,
          vibe_tags: vibeTags,
          description:
            description.trim() ||
            "Kurasi playlist komunitas DauList yang siap menemani harimu.",
          cover_image_url: coverUrl.trim() || DEFAULT_COVER,
          tracks: validTracks,
        }),
      });

      const data = (await res.json()) as {
        playlist?: PlaylistDTO;
        error?: string;
      };

      if (!res.ok || !data.playlist) {
        setError(data.error || "Gagal menyimpan playlist.");
        return;
      }

      onSaved(data.playlist, Boolean(editingPlaylist));
      onClose();
    } catch {
      setError("Terjadi kesalahan saat menyimpan playlist.");
    } finally {
      setSubmitting(false);
    }
  };

  const previewTitle = title.trim() || "Judul Playlist Kamu";
  const previewDesc =
    description.trim() ||
    "Ceritakan suasana, inspirasi, atau momen terbaik untuk mendengarkan playlist ini...";
  const validTrackCount = tracks.filter((t) => t.title.trim()).length || 1;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl max-h-[92vh] rounded-3xl border overflow-hidden flex flex-col shadow-2xl"
          style={{
            backgroundColor: "var(--bg-primary)",
            borderColor: "var(--border-subtle)",
          }}
        >
          {/* Header */}
          <div
            className="px-6 py-4 border-b flex items-center justify-between"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold">
                {editingPlaylist ? "Edit Playlist" : "Upload Playlist Spotify"}
              </h2>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Bagikan kurasi terbaikmu ke komunitas DauList dengan Live Card Preview.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/10 cursor-pointer"
              aria-label="Tutup form upload"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 2-Column Content */}
          <form
            onSubmit={handleSubmit}
            className="overflow-y-auto flex-1 p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-[1.35fr_0.9fr] gap-6"
          >
            {/* Left Form */}
            <div className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs sm:text-sm text-red-300">
                  {error}
                </div>
              )}
              {statusMessage && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs sm:text-sm text-emerald-300">
                  {statusMessage}
                </div>
              )}

              {/* Spotify URL + Auto Fetch */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Link Playlist Spotify
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Link2
                      className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                      style={{ color: "var(--text-muted)" }}
                    />
                    <input
                      type="url"
                      value={spotifyUrl}
                      onChange={(e) => setSpotifyUrl(e.target.value)}
                      placeholder="https://open.spotify.com/playlist/..."
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm outline-none"
                      style={{
                        backgroundColor: "var(--bg-surface)",
                        borderColor: "var(--border-subtle)",
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleFetchSpotify}
                    disabled={fetchingSpotify}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition-transform hover:scale-[1.02] disabled:opacity-60"
                    style={{
                      backgroundColor: "var(--accent-primary)",
                      color: "var(--accent-text)",
                    }}
                  >
                    {fetchingSpotify ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Wand2 className="w-4 h-4" />
                    )}
                    Ambil Data Otomatis
                  </button>
                </div>
              </div>

              {/* Title + Genre */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider">
                    Judul Playlist
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Misal: Senja di Sudirman"
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider">
                    Genre Utama
                  </label>
                  <select
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    {UPLOAD_GENRES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Vibe Tags */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider">
                    Vibe Tags (Maks 6)
                  </label>
                  <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {vibeTags.length}/6 dipilih
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_VIBE_TAGS.map((tag) => {
                    const selected = vibeTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className="px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer"
                        style={{
                          backgroundColor: selected
                            ? "var(--accent-primary)"
                            : "var(--bg-surface)",
                          color: selected
                            ? "var(--accent-text)"
                            : "var(--text-muted)",
                          borderColor: selected
                            ? "var(--accent-primary)"
                            : "var(--border-subtle)",
                        }}
                      >
                        #{tag}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={customTag}
                    onChange={(e) => setCustomTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCustomTag();
                      }
                    }}
                    placeholder="Tambah vibe tag kustom..."
                    className="flex-1 px-3 py-2 rounded-xl border text-xs outline-none"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomTag}
                    className="px-3 py-2 rounded-xl border text-xs font-bold hover:bg-white/10 cursor-pointer"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    Tambah
                  </button>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Deskripsi & Cerita Playlist
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ceritakan mood, kapan waktu terbaik memutarnya, atau inspirasi di balik lagu-lagu ini..."
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none resize-none"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                  }}
                />
              </div>

              {/* Custom Cover Upload or URL */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Poster / Cover Playlist
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    placeholder="URL gambar cover atau unggah poster kustom..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl border text-xs outline-none"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                    }}
                  />
                  <label
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer hover:bg-white/10 shrink-0"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    {uploadingCover ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ImagePlus className="w-4 h-4" />
                    )}
                    <span>Unggah Cover</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Tracklist Builder */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider">
                    Daftar Lagu ({tracks.length})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddTrack}
                    className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg hover:bg-white/10 cursor-pointer"
                    style={{ color: "var(--accent-primary)" }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah Lagu
                  </button>
                </div>

                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {tracks.map((tr, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-[1fr_1fr_72px_32px] gap-2 items-center"
                    >
                      <input
                        type="text"
                        value={tr.title}
                        onChange={(e) =>
                          handleTrackChange(idx, "title", e.target.value)
                        }
                        placeholder={`Judul lagu #${idx + 1}`}
                        className="px-2.5 py-2 rounded-xl border text-xs outline-none"
                        style={{
                          backgroundColor: "var(--bg-surface)",
                          borderColor: "var(--border-subtle)",
                        }}
                      />
                      <input
                        type="text"
                        value={tr.artist}
                        onChange={(e) =>
                          handleTrackChange(idx, "artist", e.target.value)
                        }
                        placeholder="Artis"
                        className="px-2.5 py-2 rounded-xl border text-xs outline-none"
                        style={{
                          backgroundColor: "var(--bg-surface)",
                          borderColor: "var(--border-subtle)",
                        }}
                      />
                      <input
                        type="text"
                        value={tr.duration}
                        onChange={(e) =>
                          handleTrackChange(idx, "duration", e.target.value)
                        }
                        placeholder="03:30"
                        className="px-2 py-2 rounded-xl border text-xs font-mono text-center outline-none"
                        style={{
                          backgroundColor: "var(--bg-surface)",
                          borderColor: "var(--border-subtle)",
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveTrack(idx)}
                        disabled={tracks.length <= 1}
                        className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 disabled:opacity-30 cursor-pointer"
                        aria-label="Hapus baris lagu"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold hover:bg-white/10 cursor-pointer"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-lg cursor-pointer disabled:opacity-60"
                  style={{
                    backgroundColor: "var(--accent-primary)",
                    color: "var(--accent-text)",
                  }}
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingPlaylist ? "Simpan Perubahan" : "Publikasikan Playlist"}
                </button>
              </div>
            </div>

            {/* Right Column: Live Card Preview */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                <Sparkles
                  className="w-4 h-4"
                  style={{ color: "var(--accent-primary)" }}
                />
                <span>Live Card Preview</span>
              </div>

              <div
                className="rounded-2xl border overflow-hidden shadow-xl max-w-sm mx-auto lg:mx-0"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div className="relative aspect-square bg-black/30">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverUrl || DEFAULT_COVER}
                    alt={previewTitle}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-black/60 text-white border border-white/15">
                      {genre}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="font-bold text-base line-clamp-1">
                      {previewTitle}
                    </h3>
                    <p
                      className="text-xs mt-1 line-clamp-2 leading-relaxed"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {previewDesc}
                    </p>
                  </div>

                  {vibeTags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {vibeTags.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="text-[10px] font-medium px-2 py-0.5 rounded-md border"
                          style={{
                            borderColor: "var(--border-subtle)",
                            color: "var(--text-muted)",
                          }}
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}

                  <div
                    className="pt-2.5 border-t flex items-center justify-between text-xs"
                    style={{
                      borderColor: "var(--border-subtle)",
                      color: "var(--text-muted)",
                    }}
                  >
                    <div className="flex items-center gap-2">
                      {authorAvatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={authorAvatar}
                          alt={authorName}
                          className="w-5 h-5 rounded-full object-cover"
                        />
                      ) : (
                        <div
                          className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
                          style={{
                            backgroundColor: "var(--accent-primary)",
                            color: "var(--accent-text)",
                          }}
                        >
                          {authorName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span className="font-medium">{authorName}</span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center gap-1">
                        <Disc3 className="w-3.5 h-3.5" />
                        {validTrackCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5" />0
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
