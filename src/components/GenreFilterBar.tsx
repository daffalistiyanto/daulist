"use client";

import React from "react";
import { GENRES } from "@/lib/constants";

interface GenreFilterBarProps {
  selectedGenre: string;
  onSelectGenre: (genre: string) => void;
}

export function GenreFilterBar({
  selectedGenre,
  onSelectGenre,
}: GenreFilterBarProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
      {GENRES.map((genre) => {
        const isActive = selectedGenre === genre;
        return (
          <button
            key={genre}
            type="button"
            onClick={() => onSelectGenre(genre)}
            className="shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all duration-200 cursor-pointer hover:scale-[1.03]"
            style={{
              backgroundColor: isActive
                ? "var(--accent-primary)"
                : "var(--bg-surface)",
              color: isActive ? "var(--accent-text)" : "var(--text-primary)",
              borderColor: isActive
                ? "var(--accent-primary)"
                : "var(--border-subtle)",
            }}
          >
            {genre}
          </button>
        );
      })}
    </div>
  );
}
