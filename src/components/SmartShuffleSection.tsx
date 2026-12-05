"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Shuffle, Sparkles } from "lucide-react";
import { PlaylistDTO } from "@/types/daulist";
import { PlaylistCard } from "@/components/PlaylistCard";

interface SmartShuffleSectionProps {
  items: PlaylistDTO[];
  mode: "pure-random" | "adaptive-70-30";
  shuffleSeed: number;
  isGuest: boolean;
  onRefresh: () => void;
  onOpenDetail: (playlist: PlaylistDTO) => void;
  onToggleFavorite: (playlist: PlaylistDTO) => void;
}

export function SmartShuffleSection({
  items,
  mode,
  shuffleSeed,
  isGuest,
  onRefresh,
  onOpenDetail,
  onToggleFavorite,
}: SmartShuffleSectionProps) {
  if (items.length === 0) return null;

  return (
    <section
      className="rounded-3xl border p-4 sm:p-6 relative overflow-hidden"
      style={{
        backgroundColor: "color-mix(in srgb, var(--bg-surface) 75%, transparent)",
        borderColor: "var(--border-subtle)",
      }}
    >
      {/* Subtle Ambient Accent Glow */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-20"
        style={{ backgroundColor: "var(--accent-primary)" }}
      />

      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight flex items-center gap-2">
              <Sparkles
                className="w-5 h-5"
                style={{ color: "var(--accent-primary)" }}
              />
              Kurasi Acak Untukmu
            </h2>
            <span
              className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
              style={{
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--bg-primary)",
                color: "var(--accent-primary)",
              }}
            >
              {mode === "adaptive-70-30"
                ? "70% Vibe-mu + 30% Eksplorasi"
                : "100% Acak Murni"}
            </span>
          </div>
          <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            {mode === "adaptive-70-30"
              ? "Dipilih adaptif dari genre & vibe yang sering kamu nikmati, plus kejutan segar."
              : "Eksplorasi bebas dari seluruh komunitas DauList. Interaksimu akan melatih algoritma!"}
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-[1.03] active:scale-95 cursor-pointer shrink-0"
          style={{
            backgroundColor: "var(--accent-primary)",
            color: "var(--accent-text)",
          }}
        >
          <motion.span
            key={shuffleSeed}
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="inline-flex"
          >
            <Shuffle className="w-4 h-4" />
          </motion.span>
          Acak Ulang (Refresh)
        </button>
      </div>

      <AnimatePresence mode="popLayout">
        <motion.div
          key={shuffleSeed}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.28 }}
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        >
          {items.map((pl) => (
            <PlaylistCard
              key={`${shuffleSeed}-${pl.id}`}
              playlist={pl}
              isGuest={isGuest}
              onOpenDetail={onOpenDetail}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
