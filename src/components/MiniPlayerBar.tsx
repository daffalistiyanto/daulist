"use client";

import React from "react";
import { Pause, Play, Volume2, X } from "lucide-react";
import { useAudioPreview } from "@/components/Providers";

export function MiniPlayerBar() {
  const { active, isPlaying, progress, togglePlayPause, stopPreview } =
    useAudioPreview();

  if (!active) return null;

  return (
    <div
      className="fixed bottom-16 lg:bottom-4 right-4 left-4 lg:left-[304px] z-40 rounded-2xl border shadow-2xl backdrop-blur-xl overflow-hidden"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      {/* Top Progress Strip */}
      <div className="h-1 w-full bg-white/10">
        <div
          className="h-full transition-all duration-200"
          style={{
            width: `${progress}%`,
            backgroundColor: "var(--accent-primary)",
          }}
        />
      </div>

      <div className="px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={active.track.coverUrl || active.coverUrl}
            alt={active.track.title}
            className="w-10 h-10 rounded-xl object-cover shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold truncate">{active.track.title}</p>
              {isPlaying && (
                <div className="flex items-end gap-0.5 h-3.5 shrink-0">
                  <span
                    className="w-0.5 rounded-full eq-bar-1"
                    style={{ backgroundColor: "var(--accent-primary)" }}
                  />
                  <span
                    className="w-0.5 rounded-full eq-bar-2"
                    style={{ backgroundColor: "var(--accent-primary)" }}
                  />
                  <span
                    className="w-0.5 rounded-full eq-bar-3"
                    style={{ backgroundColor: "var(--accent-primary)" }}
                  />
                </div>
              )}
            </div>
            <p
              className="text-xs truncate"
              style={{ color: "var(--text-muted)" }}
            >
              {active.track.artist} • {active.playlistTitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className="hidden sm:inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded-full bg-white/5"
            style={{ color: "var(--text-muted)" }}
          >
            <Volume2 className="w-3.5 h-3.5" />
            {active.track.previewUrl ? "Preview 30s" : "Ambient Preview"}
          </span>

          <button
            type="button"
            onClick={togglePlayPause}
            aria-label={isPlaying ? "Jeda preview" : "Putar preview"}
            className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
            style={{
              backgroundColor: "var(--accent-primary)",
              color: "var(--accent-text)",
            }}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={stopPreview}
            aria-label="Tutup pemutar"
            className="p-2 rounded-full hover:bg-white/10 cursor-pointer"
            style={{ color: "var(--text-muted)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
