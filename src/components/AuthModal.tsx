"use client";

import React, { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Disc3,
  Heart,
  Loader2,
  Lock,
  Mail,
  Plus,
  Sparkles,
  User,
  X,
} from "lucide-react";

export type PendingAuthReason =
  | { type: "upload" }
  | { type: "favorite"; playlistId: string; playlistTitle: string }
  | { type: "general" };

interface AuthModalProps {
  isOpen: boolean;
  reason: PendingAuthReason;
  onClose: () => void;
  onSuccess: () => void;
}

export function AuthModal({
  isOpen,
  reason,
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [oauthInfo, setOauthInfo] = useState<{
    google: boolean;
    spotify: boolean;
  }>({ google: false, spotify: false });

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetch("/api/auth/providers-status")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { google?: boolean; spotify?: boolean } | null) => {
        if (active && d) {
          setOauthInfo({
            google: Boolean(d.google),
            spotify: Boolean(d.spotify),
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const reasonBanner =
    reason.type === "upload"
      ? {
          icon: Plus,
          title: "Masuk untuk Mengunggah Playlist",
          desc: "Kamu sedang menjelajah dalam Mode Guest. Masuk atau daftar akun gratis untuk membagikan kurasi playlist ke komunitas DauList.",
        }
      : reason.type === "favorite"
        ? {
            icon: Heart,
            title: "Masuk untuk Menyimpan ke Favorit",
            desc: `Playlist "${reason.playlistTitle}" akan langsung tersimpan ke koleksi Favorit Saya begitu kamu masuk.`,
          }
        : {
            icon: Sparkles,
            title: "Masuk ke Akun DauList",
            desc: "Sinkronkan preferensi tema, Smart Shuffle Vibe, playlist favorit, dan unggahanmu di semua perangkat.",
          };

  const ReasonIcon = reasonBanner.icon;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "register") {
        const regRes = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, username, password }),
        });
        const regJson = (await regRes.json()) as { error?: string };
        if (!regRes.ok) {
          setError(regJson.error || "Pendaftaran gagal.");
          setLoading(false);
          return;
        }
      }

      const signInRes = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (signInRes?.error) {
        setError("Email atau kata sandi tidak cocok.");
        setLoading(false);
        return;
      }

      onSuccess();
    } catch {
      setError("Terjadi kesalahan saat proses autentikasi.");
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthClick = (provider: "google" | "spotify") => {
    const enabled =
      provider === "google" ? oauthInfo.google : oauthInfo.spotify;
    if (!enabled) {
      setError(
        `OAuth ${provider === "google" ? "Google" : "Spotify"} belum dikonfigurasi di environment (.env.local / Vercel). Gunakan Email & Password atau isi ${
          provider === "google"
            ? "GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET"
            : "SPOTIFY_CLIENT_ID & SPOTIFY_CLIENT_SECRET"
        }.`
      );
      return;
    }
    signIn(provider);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md rounded-3xl border p-6 shadow-2xl space-y-5"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal masuk"
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Explanation Banner */}
          <div
            className="rounded-2xl p-4 border flex items-start gap-3"
            style={{
              backgroundColor: "var(--bg-primary)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: "var(--accent-primary)",
                color: "var(--accent-text)",
              }}
            >
              <ReasonIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold">{reasonBanner.title}</h3>
              <p
                className="text-xs mt-1 leading-relaxed"
                style={{ color: "var(--text-muted)" }}
              >
                {reasonBanner.desc}
              </p>
            </div>
          </div>

          {/* Mode Tabs */}
          <div
            className="grid grid-cols-2 p-1 rounded-xl border"
            style={{
              backgroundColor: "var(--bg-primary)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className="py-2 rounded-lg text-xs font-bold transition-all cursor-pointer"
              style={{
                backgroundColor:
                  mode === "login" ? "var(--accent-primary)" : "transparent",
                color:
                  mode === "login"
                    ? "var(--accent-text)"
                    : "var(--text-muted)",
              }}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className="py-2 rounded-lg text-xs font-bold transition-all cursor-pointer"
              style={{
                backgroundColor:
                  mode === "register" ? "var(--accent-primary)" : "transparent",
                color:
                  mode === "register"
                    ? "var(--accent-text)"
                    : "var(--text-muted)",
              }}
            >
              Daftar Baru
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300 leading-relaxed">
              {error}
            </div>
          )}

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === "register" && (
              <div className="relative">
                <User
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nama panggilan / username"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm outline-none"
                  style={{
                    backgroundColor: "var(--bg-primary)",
                    borderColor: "var(--border-subtle)",
                  }}
                />
              </div>
            )}

            <div className="relative">
              <Mail
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: "var(--text-muted)" }}
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@kamu.com"
                className="w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm outline-none"
                style={{
                  backgroundColor: "var(--bg-primary)",
                  borderColor: "var(--border-subtle)",
                }}
              />
            </div>

            <div className="relative">
              <Lock
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: "var(--text-muted)" }}
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Kata sandi (min. 6 karakter)"
                className="w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm outline-none"
                style={{
                  backgroundColor: "var(--bg-primary)",
                  borderColor: "var(--border-subtle)",
                }}
              />
            </div>

            {mode === "login" && (
              <button
                type="button"
                onClick={() => {
                  setEmail("daffa@daulist.id");
                  setPassword("daulist123");
                }}
                className="text-[11px] font-semibold underline hover:opacity-80 cursor-pointer"
                style={{ color: "var(--accent-primary)" }}
              >
                Isi akun demo (daffa@daulist.id)
              </button>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-bold shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-transform hover:scale-[1.01] disabled:opacity-60"
              style={{
                backgroundColor: "var(--accent-primary)",
                color: "var(--accent-text)",
              }}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === "login" ? "Masuk & Lanjutkan" : "Daftar & Lanjutkan"}
            </button>
          </form>

          {/* OAuth Divider */}
          <div className="flex items-center gap-3">
            <div
              className="flex-1 h-px"
              style={{ backgroundColor: "var(--border-subtle)" }}
            />
            <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              atau masuk cepat dengan
            </span>
            <div
              className="flex-1 h-px"
              style={{ backgroundColor: "var(--border-subtle)" }}
            />
          </div>

          {/* OAuth Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleOAuthClick("spotify")}
              className="py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-colors cursor-pointer"
              style={{
                backgroundColor: "var(--bg-primary)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <Disc3 className="w-4 h-4 text-[#1DB954]" />
              Spotify
            </button>
            <button
              type="button"
              onClick={() => handleOAuthClick("google")}
              className="py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-colors cursor-pointer"
              style={{
                backgroundColor: "var(--bg-primary)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <span className="font-extrabold text-sm">G</span>
              Google
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
