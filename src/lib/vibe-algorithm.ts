import { PlaylistDTO, VibeWeights } from "@/types/daulist";

export type InteractionType = "view" | "play" | "favorite";

const INTERACTION_DELTA: Record<InteractionType, number> = {
  view: 1,
  play: 1.5,
  favorite: 2.5,
};

export function addVibeInteraction(
  current: VibeWeights,
  genre: string,
  vibeTags: string[],
  type: InteractionType
): VibeWeights {
  const next: VibeWeights = { ...current };
  const delta = INTERACTION_DELTA[type];

  if (genre && genre !== "Semua") {
    const key = `genre:${genre}`;
    next[key] = Number(((next[key] || 0) + delta).toFixed(2));
  }

  for (const tag of vibeTags) {
    const clean = tag.trim();
    if (!clean) continue;
    const key = `tag:${clean}`;
    next[key] = Number(((next[key] || 0) + delta * 0.75).toFixed(2));
  }

  return next;
}

export function getTotalVibeWeight(weights: VibeWeights): number {
  return Object.values(weights).reduce((sum, val) => sum + (Number(val) || 0), 0);
}

export function getTopVibeLabels(
  weights: VibeWeights,
  limit = 4
): Array<{ label: string; score: number }> {
  return Object.entries(weights)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([key, score]) => ({
      label: key.replace(/^(genre:|tag:)/, ""),
      score,
    }));
}

export function computePlaylistVibeScore(
  playlist: PlaylistDTO,
  weights: VibeWeights
): number {
  const totalWeight = getTotalVibeWeight(weights);
  if (totalWeight <= 0) return 0;

  const maxGenreWeight = Math.max(
    1,
    ...Object.entries(weights)
      .filter(([k]) => k.startsWith("genre:"))
      .map(([, v]) => v)
  );
  const maxTagWeight = Math.max(
    1,
    ...Object.entries(weights)
      .filter(([k]) => k.startsWith("tag:"))
      .map(([, v]) => v)
  );

  const genreScore = (weights[`genre:${playlist.genre}`] || 0) / maxGenreWeight;
  let tagMatches = 0;
  let tagAccum = 0;
  for (const tag of playlist.vibe_tags) {
    const w = weights[`tag:${tag}`] || 0;
    if (w > 0) {
      tagMatches += 1;
      tagAccum += w / maxTagWeight;
    }
  }
  const tagScore =
    playlist.vibe_tags.length > 0
      ? Math.min(1, tagAccum / Math.max(1, Math.min(2, playlist.vibe_tags.length)))
      : 0;

  const raw = genreScore * 0.58 + tagScore * 0.42 + (tagMatches > 1 ? 0.08 : 0);
  if (raw <= 0) return 0;
  // Scale into 68% - 98% realistic match range for strong matches
  return Math.min(98, Math.max(55, Math.round(58 + raw * 40)));
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Smart Shuffle Vibe Algorithm:
 * - New user (total weight < 2): 100% pure random discovery.
 * - Experienced user: 70% aligned with learned genre/vibe weights + 30% fresh exploration.
 */
export function selectSmartShuffle(
  playlists: PlaylistDTO[],
  weights: VibeWeights,
  count = 4,
  previousIds: string[] = []
): { items: PlaylistDTO[]; mode: "pure-random" | "adaptive-70-30" } {
  if (playlists.length === 0) {
    return { items: [], mode: "pure-random" };
  }

  const totalWeight = getTotalVibeWeight(weights);
  const targetCount = Math.min(count, playlists.length);

  // Prefer rotating out previously shown spotlight cards when pool is larger
  const freshPool =
    playlists.length > targetCount
      ? playlists.filter((p) => !previousIds.includes(p.id))
      : playlists;
  const workingPool = freshPool.length >= targetCount ? freshPool : playlists;

  if (totalWeight < 2) {
    const picked = shuffleArray(workingPool)
      .slice(0, targetCount)
      .map((p) => ({
        ...p,
        matchReason: "random" as const,
        matchScore: undefined,
      }));
    return { items: picked, mode: "pure-random" };
  }

  // Score every playlist in working pool
  const scored = workingPool.map((p) => ({
    playlist: p,
    score: computePlaylistVibeScore(p, weights),
  }));

  const alignedCandidates = scored
    .filter((s) => s.score >= 60)
    .sort((a, b) => b.score - a.score);
  const exploreCandidates = scored.filter((s) => s.score < 60);

  // 70% aligned, 30% exploration
  const alignedTarget = Math.min(
    alignedCandidates.length,
    Math.max(1, Math.round(targetCount * 0.7))
  );

  // Weighted-random pick from top aligned pool so Refresh rotates nicely
  const topWindow = alignedCandidates.slice(
    0,
    Math.max(alignedTarget + 2, Math.ceil(alignedCandidates.length * 0.75))
  );
  const chosenAligned = shuffleArray(topWindow)
    .slice(0, alignedTarget)
    .map((entry) => ({
      ...entry.playlist,
      matchScore: entry.score,
      matchReason: "vibe" as const,
    }));

  const chosenIds = new Set(chosenAligned.map((p) => p.id));
  const remainingNeeded = targetCount - chosenAligned.length;

  const fallbackExplorePool =
    exploreCandidates.length >= remainingNeeded
      ? exploreCandidates.map((e) => e.playlist)
      : workingPool.filter((p) => !chosenIds.has(p.id));

  const chosenExplore = shuffleArray(fallbackExplorePool)
    .filter((p) => !chosenIds.has(p.id))
    .slice(0, remainingNeeded)
    .map((p) => ({
      ...p,
      matchReason: "explore" as const,
      matchScore: undefined,
    }));

  // Interleave so exploration card sits naturally inside spotlight grid
  const combined = shuffleArray([...chosenAligned, ...chosenExplore]);
  return { items: combined, mode: "adaptive-70-30" };
}
