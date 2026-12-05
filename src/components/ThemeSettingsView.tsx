"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Check,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { CINEMATIC_PRESETS, DEFAULT_THEME } from "@/lib/constants";
import {
  deriveMutedText,
  ensureContrastText,
  getContrastRatio,
  getReadableTextColor,
} from "@/lib/color-utils";
import { useTheme } from "@/components/Providers";
import { ThemePreference } from "@/types/daulist";

export function ThemeSettingsView() {
  const { theme, setTheme, resetTheme } = useTheme();
  const [autoFixEnabled, setAutoFixEnabled] = useState(true);

  const contrastRatio = getContrastRatio(theme.bgPrimary, theme.textPrimary);
  const surfaceContrast = getContrastRatio(theme.bgSurface, theme.textPrimary);
  const lowestContrast = Math.min(contrastRatio, surfaceContrast);
  const contrastGrade =
    lowestContrast >= 7
      ? "AAA Optimal"
      : lowestContrast >= 4.5
        ? "AA Baik"
        : "Kontras Rendah";

  const handleCustomColorChange = (
    field: "bgPrimary" | "bgSurface" | "accentPrimary" | "textPrimary",
    value: string
  ) => {
    const updated: ThemePreference = {
      ...theme,
      presetId: "custom",
      name: "Kustomisasi Pribadi",
      isCustom: true,
      [field]: value,
    };

    if (autoFixEnabled && (field === "bgPrimary" || field === "bgSurface")) {
      const safe = ensureContrastText(updated.bgPrimary, updated.textPrimary, 4.5);
      updated.textPrimary = safe.color;
    }

    updated.textMuted = deriveMutedText(updated.bgPrimary, updated.textPrimary);
    setTheme(updated, true);
  };

  const handleAutoFixContrast = () => {
    const fixedText = getReadableTextColor(theme.bgPrimary);
    setTheme(
      {
        ...theme,
        presetId: "custom",
        name: "Kustomisasi Pribadi",
        isCustom: true,
        textPrimary: fixedText,
        textMuted: deriveMutedText(theme.bgPrimary, fixedText),
      },
      true
    );
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Palette
              className="w-7 h-7"
              style={{ color: "var(--accent-primary)" }}
            />
            Pengaturan Tampilan & Palet Sinematik
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            Pilih 10 palet warna eksklusif atau rancang komposisi warnamu sendiri dengan Auto-Contrast Checker.
          </p>
        </div>

        <button
          type="button"
          onClick={resetTheme}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all hover:bg-white/10 cursor-pointer self-start"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <RotateCcw className="w-4 h-4" />
          Reset ke Default ({DEFAULT_THEME.name})
        </button>
      </div>

      {/* 1. 10 Cinematic Color Presets */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles
            className="w-4 h-4"
            style={{ color: "var(--accent-primary)" }}
          />
          <h2 className="text-base sm:text-lg font-bold">
            10 Preset Palet Warna Sinematik Eksklusif
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
          {CINEMATIC_PRESETS.map((preset) => {
            const isActive =
              !theme.isCustom && theme.presetId === preset.presetId;

            return (
              <button
                key={preset.presetId}
                type="button"
                onClick={() => setTheme(preset, true)}
                className="group relative text-left rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-1 cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: isActive
                    ? "var(--accent-primary)"
                    : "var(--border-subtle)",
                  boxShadow: isActive
                    ? `0 0 0 2px var(--accent-primary)`
                    : undefined,
                }}
              >
                {/* Dual Swatch Preview */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center -space-x-2">
                    <span
                      className="w-8 h-8 rounded-full border-2 border-white/25 shadow-md"
                      style={{ backgroundColor: preset.bgPrimary }}
                      title={`Background: ${preset.bgPrimary}`}
                    />
                    <span
                      className="w-8 h-8 rounded-full border-2 border-white/25 shadow-md"
                      style={{ backgroundColor: preset.accentPrimary }}
                      title={`Accent: ${preset.accentPrimary}`}
                    />
                  </div>

                  {isActive ? (
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center"
                      style={{
                        backgroundColor: "var(--accent-primary)",
                        color: "var(--accent-text)",
                      }}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  ) : (
                    <span
                      className="text-xs font-mono font-bold"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {preset.number}
                    </span>
                  )}
                </div>

                <div className="font-bold text-sm">{preset.name}</div>
                <p
                  className="text-[11px] mt-1 line-clamp-2 leading-relaxed"
                  style={{ color: "var(--text-muted)" }}
                >
                  {preset.tagline}
                </p>

                <div
                  className="mt-3 pt-2.5 border-t flex items-center justify-between text-[10px] font-mono"
                  style={{
                    borderColor: "var(--border-subtle)",
                    color: "var(--text-muted)",
                  }}
                >
                  <span>{preset.bgPrimary}</span>
                  <span>{preset.accentPrimary}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Custom Theme Builder + Auto-Contrast Checker */}
      <section
        className="rounded-3xl border p-5 sm:p-6 space-y-6"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
              <Wand2
                className="w-5 h-5"
                style={{ color: "var(--accent-primary)" }}
              />
              Custom Theme Builder
            </h2>
            <p
              className="text-xs sm:text-sm mt-1"
              style={{ color: "var(--text-muted)" }}
            >
              Sesuaikan warna latar, permukaan kartu, aksen, dan teks secara real-time.
            </p>
          </div>

          {/* Auto-Contrast Checker Status Badge */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold"
              style={{
                backgroundColor: "var(--bg-primary)",
                borderColor:
                  lowestContrast >= 4.5
                    ? "rgba(16, 185, 129, 0.4)"
                    : "rgba(245, 158, 11, 0.5)",
                color: lowestContrast >= 4.5 ? "#34D399" : "#FBBF24",
              }}
            >
              {lowestContrast >= 4.5 ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                <AlertTriangle className="w-4 h-4" />
              )}
              <span>
                Kontras {lowestContrast.toFixed(1)}:1 ({contrastGrade})
              </span>
            </div>

            {lowestContrast < 4.5 && (
              <button
                type="button"
                onClick={handleAutoFixContrast}
                className="px-3 py-2 rounded-xl text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: "var(--accent-primary)",
                  color: "var(--accent-text)",
                }}
              >
                Perbaiki Kontras Otomatis
              </button>
            )}
          </div>
        </div>

        {/* 4 Color Pickers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(
            [
              {
                key: "bgPrimary",
                label: "Warna Latar Utama",
                desc: "CSS --bg-primary",
                value: theme.bgPrimary,
              },
              {
                key: "bgSurface",
                label: "Warna Kartu / Permukaan",
                desc: "CSS --bg-surface",
                value: theme.bgSurface,
              },
              {
                key: "accentPrimary",
                label: "Warna Aksen Utama",
                desc: "CSS --accent-primary",
                value: theme.accentPrimary,
              },
              {
                key: "textPrimary",
                label: "Warna Teks Utama",
                desc: "CSS --text-primary",
                value: theme.textPrimary,
              },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              className="rounded-2xl border p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors hover:border-white/30"
              style={{
                backgroundColor: "var(--bg-primary)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div className="min-w-0">
                <div className="text-xs font-bold">{item.label}</div>
                <div
                  className="text-[11px] font-mono mt-0.5"
                  style={{ color: "var(--text-muted)" }}
                >
                  {item.value.toUpperCase()}
                </div>
                <div
                  className="text-[10px] mt-0.5 opacity-75"
                  style={{ color: "var(--text-muted)" }}
                >
                  {item.desc}
                </div>
              </div>
              <input
                type="color"
                value={item.value}
                onChange={(e) =>
                  handleCustomColorChange(item.key, e.target.value)
                }
                className="w-11 h-11 rounded-xl border-0 bg-transparent cursor-pointer shrink-0"
              />
            </label>
          ))}
        </div>

        {/* Auto-Contrast Guard Toggle */}
        <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm cursor-pointer select-none">
          <input
            type="checkbox"
            checked={autoFixEnabled}
            onChange={(e) => setAutoFixEnabled(e.target.checked)}
            className="w-4 h-4 accent-[var(--accent-primary)] rounded"
          />
          <span>
            Aktifkan <strong>Auto-Contrast Guard</strong> (otomatis menyesuaikan keterbacaan teks saat warna latar diganti)
          </span>
        </label>
      </section>
    </div>
  );
}
