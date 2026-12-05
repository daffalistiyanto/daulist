"use client";

import React, { useEffect, useState } from "react";
import {
  Disc3,
  Lock,
  LogIn,
  LogOut,
  Plus,
  Search,
  User as UserIcon,
  X,
} from "lucide-react";

interface TopBarProps {
  userName: string | null;
  userAvatar?: string | null;
  isGuest: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onUploadClick: () => void;
  onLoginClick: () => void;
  onLogoutClick: () => void;
}

function getDynamicGreeting(hour: number, displayName: string): string {
  if (hour >= 4 && hour <= 10) {
    return `Selamat Pagi, ${displayName} ☀️ — Awali harimu dengan kurasi musik terbaik di DauList.`;
  }
  if (hour >= 11 && hour <= 14) {
    return `Selamat Siang, ${displayName} 🌤️ — Butuh penyegar suasana di tengah aktivitas?`;
  }
  if (hour >= 15 && hour <= 17) {
    return `Selamat Sore, ${displayName} 🌇 — Teman santai menjelang senja.`;
  }
  return `Selamat Malam, ${displayName} 🌙 — Saatnya menyelami vibe malam ini.`;
}

export function TopBar({
  userName,
  userAvatar,
  isGuest,
  searchQuery,
  onSearchChange,
  onUploadClick,
  onLoginClick,
  onLogoutClick,
}: TopBarProps) {
  const [hour, setHour] = useState<number>(() => new Date().getHours());
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const update = () => setHour(new Date().getHours());
    update();
    const id = window.setInterval(update, 60000);
    return () => window.clearInterval(id);
  }, []);

  const displayName = userName?.trim() || "Guest";
  const greeting = getDynamicGreeting(hour, displayName);

  return (
    <header
      className="sticky top-0 z-20 border-b backdrop-blur-xl px-4 sm:px-6 lg:px-8 py-4"
      style={{
        backgroundColor: "color-mix(in srgb, var(--bg-primary) 86%, transparent)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="flex flex-col gap-3.5">
        {/* Top Row: Brand on Mobile + Dynamic Greeting + Action Buttons */}
        <div className="flex items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="lg:hidden w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: "var(--accent-primary)",
                color: "var(--accent-text)",
              }}
            >
              <Disc3 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold leading-snug">
                {greeting}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onUploadClick}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-lg transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              style={{
                backgroundColor: "var(--accent-primary)",
                color: "var(--accent-text)",
              }}
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">Upload Playlist</span>
              <span className="sm:hidden">Upload</span>
              {isGuest && <Lock className="w-3.5 h-3.5 opacity-80" />}
            </button>

            {isGuest ? (
              <button
                type="button"
                onClick={onLoginClick}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              >
                <LogIn className="w-4 h-4" />
                <span>Masuk</span>
              </button>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border transition-all cursor-pointer"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  {userAvatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={userAvatar}
                      alt={displayName}
                      className="w-7 h-7 rounded-lg object-cover"
                    />
                  ) : (
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center"
                      style={{
                        backgroundColor: "var(--accent-primary)",
                        color: "var(--accent-text)",
                      }}
                    >
                      <UserIcon className="w-4 h-4" />
                    </div>
                  )}
                  <span className="hidden md:inline text-xs font-bold max-w-[120px] truncate">
                    {displayName}
                  </span>
                </button>

                {menuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-48 rounded-2xl border shadow-2xl p-1.5 z-50"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    <div
                      className="px-3 py-2 border-b mb-1"
                      style={{ borderColor: "var(--border-subtle)" }}
                    >
                      <div className="text-xs font-bold truncate">
                        {displayName}
                      </div>
                      <div
                        className="text-[11px]"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Akun Kurator Terdaftar
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onLogoutClick();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Keluar Akun
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Global Real-Time Search Bar */}
        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: "var(--text-muted)" }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari judul playlist, genre, nama creator, vibe tag, atau judul lagu di dalamnya..."
            className="w-full pl-11 pr-10 py-3 rounded-2xl border text-sm outline-none transition-all focus:ring-2"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Hapus pencarian"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-white/10 cursor-pointer"
              style={{ color: "var(--text-muted)" }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
