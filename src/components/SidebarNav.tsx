"use client";

import React from "react";
import {
  Compass,
  Disc3,
  Heart,
  ListMusic,
  Palette,
  Sparkles,
} from "lucide-react";
import { VibeWeights } from "@/types/daulist";
import { getTopVibeLabels, getTotalVibeWeight } from "@/lib/vibe-algorithm";

export type NavTab = "home" | "favorites" | "mine" | "theme";

interface SidebarNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  vibeWeights: VibeWeights;
  favoritesCount: number;
  myPlaylistsCount: number;
  isGuest: boolean;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "home",
    label: "Beranda",
    sublabel: "Jelajah Acak",
    icon: Compass,
  },
  {
    id: "favorites",
    label: "Favorit Saya",
    sublabel: "Playlist Tersimpan",
    icon: Heart,
  },
  {
    id: "mine",
    label: "Playlist Saya",
    sublabel: "Kurasi Milikmu",
    icon: ListMusic,
  },
  {
    id: "theme",
    label: "Tema & Warna",
    sublabel: "Palet Sinematik",
    icon: Palette,
  },
];

export function SidebarNav({
  activeTab,
  onSelectTab,
  vibeWeights,
  favoritesCount,
  myPlaylistsCount,
  isGuest,
}: SidebarNavProps) {
  const totalWeight = getTotalVibeWeight(vibeWeights);
  const topVibes = getTopVibeLabels(vibeWeights, 3);
  const isAdaptive = totalWeight >= 2;

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside
        className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 z-30 border-r backdrop-blur-xl"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        {/* Brand Identity */}
        <div className="px-6 pt-7 pb-6 flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg transition-transform duration-300 hover:rotate-12"
            style={{
              backgroundColor: "var(--accent-primary)",
              color: "var(--accent-text)",
            }}
          >
            <Disc3 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight">
                DauList
              </span>
              <span
                className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md"
                style={{
                  backgroundColor: "rgba(255,255,255,0.09)",
                  color: "var(--accent-primary)",
                }}
              >
                Beta
              </span>
            </div>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Komunitas Kurasi Spotify
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="px-4 space-y-1.5 flex-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badgeCount =
              item.id === "favorites"
                ? favoritesCount
                : item.id === "mine"
                  ? myPlaylistsCount
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl text-left transition-all duration-200 group cursor-pointer"
                style={{
                  backgroundColor: isActive
                    ? "var(--accent-primary)"
                    : "transparent",
                  color: isActive
                    ? "var(--accent-text)"
                    : "var(--text-primary)",
                }}
              >
                <div className="flex items-center gap-3.5">
                  <Icon
                    className={`w-5 h-5 transition-transform duration-200 ${
                      isActive ? "scale-110" : "group-hover:scale-110"
                    }`}
                  />
                  <div>
                    <div className="text-sm font-bold leading-tight">
                      {item.label}
                    </div>
                    <div
                      className="text-[11px] leading-tight mt-0.5"
                      style={{
                        color: isActive
                          ? "var(--accent-text)"
                          : "var(--text-muted)",
                        opacity: isActive ? 0.85 : 1,
                      }}
                    >
                      {item.sublabel}
                    </div>
                  </div>
                </div>
                {badgeCount !== null && badgeCount > 0 && (
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: isActive
                        ? "rgba(0,0,0,0.18)"
                        : "rgba(255,255,255,0.1)",
                      color: isActive
                        ? "var(--accent-text)"
                        : "var(--text-primary)",
                    }}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Smart Shuffle Vibe Radar Widget */}
        <div className="p-4">
          <div
            className="rounded-2xl p-4 border space-y-3"
            style={{
              backgroundColor: "var(--bg-primary)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles
                  className="w-4 h-4"
                  style={{ color: "var(--accent-primary)" }}
                />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Smart Shuffle Vibe
                </span>
              </div>
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: "rgba(255,255,255,0.08)",
                  color: "var(--accent-primary)",
                }}
              >
                {isAdaptive ? "70/30 Aktif" : "100% Acak"}
              </span>
            </div>

            {topVibes.length > 0 ? (
              <div className="space-y-2">
                <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                  Algoritma mempelajari seleramu ({isGuest ? "tersimpan lokal" : "tersinkron akun"}):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {topVibes.map((v) => (
                    <span
                      key={v.label}
                      className="text-[11px] font-medium px-2.5 py-1 rounded-full border"
                      style={{
                        borderColor: "var(--border-subtle)",
                        backgroundColor: "var(--bg-surface)",
                      }}
                    >
                      {v.label}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <p
                className="text-xs leading-relaxed"
                style={{ color: "var(--text-muted)" }}
              >
                Klik, putar, atau favoritkan playlist untuk melatih rasio rekomendasi{" "}
                <strong style={{ color: "var(--text-primary)" }}>
                  70% selaras vibe + 30% eksplorasi
                </strong>
                .
              </p>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-xl px-2 py-1.5 flex items-center justify-around"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
              style={{
                color: isActive
                  ? "var(--accent-primary)"
                  : "var(--text-muted)",
              }}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
