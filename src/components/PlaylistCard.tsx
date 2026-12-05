"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Disc3,
  Heart,
  Lock,
  Play,
  Sparkles,
  Trash2,
  Pencil,
} from "lucide-react";
import { PlaylistDTO } from "@/types/daulist";

interface PlaylistCardProps {
  playlist: PlaylistDTO;
  isGuest: boolean;
  onOpenDetail: (playlist: PlaylistDTO) => void;
  onToggleFavorite: (playlist: PlaylistDTO) => void;
  showOwnerActions?: boolean;
  onEdit?: (playlist: PlaylistDTO) => void;
  onDelete?: (playlist: PlaylistDTO) => void;
}

export function PlaylistCard({
  playlist,
  isGuest,
  onOpenDetail,
  onToggleFavorite,
  showOwnerActions = false,
  onEdit,
  onDelete,
}: PlaylistCardProps) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.25 }}
      onClick={() => onOpenDetail(playlist)}
      className="group relative rounded-2xl border overflow-hidden cursor-pointer flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      {/* Cover Image */}
      <div className="relative aspect-square overflow-hidden bg-black/30">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={playlist.cover_image_url}
          alt={playlist.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          <span
            className="text-[11px] font-bold px-2.5 py-1 rounded-full backdrop-blur-md"
            style={{
              backgroundColor: "rgba(0,0,0,0.62)",
              color: "#FFFFFF",
              border: "1px solid rgba(255,255,255,0.16)",
            }}
          >
            {playlist.genre}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(playlist);
            }}
            aria-label="Simpan ke Favorit"
            className="w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-transform hover:scale-110 active:scale-95 cursor-pointer"
            style={{
              backgroundColor: playlist.isFavorited
                ? "var(--accent-primary)"
                : "rgba(0,0,0,0.58)",
              color: playlist.isFavorited ? "var(--accent-text)" : "#FFFFFF",
              border: "1px solid rgba(255,255,255,0.18)",
            }}
          >
            <Heart
              className={`w-4 h-4 ${playlist.isFavorited ? "fill-current" : ""}`}
            />
            {isGuest && (
              <Lock className="w-2.5 h-2.5 absolute -bottom-0.5 -right-0.5 bg-black/80 text-white rounded-full p-0.5" />
            )}
          </button>
        </div>

        {/* Vibe Match / Explore Indicator */}
        {playlist.matchReason === "vibe" && playlist.matchScore && (
          <div className="absolute bottom-3 left-3 right-14">
            <span
              className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-lg"
              style={{
                backgroundColor: "var(--accent-primary)",
                color: "var(--accent-text)",
              }}
            >
              <Sparkles className="w-3 h-3" />
              {playlist.matchScore}% Cocok dengan Vibe-mu
            </span>
          </div>
        )}
        {playlist.matchReason === "explore" && (
          <div className="absolute bottom-3 left-3 right-14">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/20 text-white backdrop-blur-md border border-white/20">
              <Sparkles className="w-3 h-3" />
              Eksplorasi Baru
            </span>
          </div>
        )}

        {/* Hover Play Trigger */}
        <div
          className="absolute bottom-3 right-3 w-11 h-11 rounded-full flex items-center justify-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200"
          style={{
            backgroundColor: "var(--accent-primary)",
            color: "var(--accent-text)",
          }}
        >
          <Play className="w-5 h-5 fill-current ml-0.5" />
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="font-bold text-sm sm:text-base leading-snug line-clamp-1 group-hover:underline">
            {playlist.title}
          </h3>
          <p
            className="text-xs mt-1 line-clamp-2 leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            {playlist.description}
          </p>
        </div>

        {/* Vibe Tags */}
        {playlist.vibe_tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {playlist.vibe_tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-medium px-2 py-0.5 rounded-md border"
                style={{
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-muted)",
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div
          className="pt-2.5 border-t flex items-center justify-between gap-2 text-xs"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex items-center gap-2 min-w-0">
            {playlist.author.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={playlist.author.avatar_url}
                alt={playlist.author.username}
                className="w-5 h-5 rounded-full object-cover shrink-0"
              />
            ) : (
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                style={{
                  backgroundColor: "var(--accent-primary)",
                  color: "var(--accent-text)",
                }}
              >
                {playlist.author.username.charAt(0).toUpperCase()}
              </div>
            )}
            <span
              className="truncate font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              {playlist.author.username}
            </span>
          </div>

          <div
            className="flex items-center gap-2.5 shrink-0"
            style={{ color: "var(--text-muted)" }}
          >
            <span className="inline-flex items-center gap-1">
              <Disc3 className="w-3.5 h-3.5" />
              {playlist.tracks.length}
            </span>
            <span className="inline-flex items-center gap-1">
              <Heart className="w-3.5 h-3.5" />
              {playlist.likes_count}
            </span>
          </div>
        </div>

        {/* Owner CRUD Actions if on "Playlist Saya" */}
        {showOwnerActions && (
          <div
            className="pt-2 flex items-center gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(playlist)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-semibold border hover:bg-white/10 transition-colors cursor-pointer"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(playlist)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-semibold border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus
              </button>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}
