export interface TrackItem {
  number: number;
  title: string;
  artist: string;
  album: string;
  duration: string;
  durationMs?: number;
  coverUrl?: string;
  previewUrl?: string;
}

export interface ThemePreference {
  presetId: string;
  name: string;
  bgPrimary: string;
  bgSurface: string;
  accentPrimary: string;
  textPrimary: string;
  textMuted: string;
  isCustom?: boolean;
}

export type VibeWeights = Record<string, number>;

export interface PlaylistAuthor {
  id: string;
  username: string;
  avatar_url?: string | null;
}

export interface PlaylistDTO {
  id: string;
  user_id: string;
  spotify_url: string;
  title: string;
  description: string;
  cover_image_url: string;
  genre: string;
  vibe_tags: string[];
  tracks: TrackItem[];
  likes_count: number;
  created_at: string;
  author: PlaylistAuthor;
  isFavorited?: boolean;
  matchScore?: number;
  matchReason?: "vibe" | "explore" | "random";
}

export interface UserProfileDTO {
  id: string;
  email: string;
  username: string;
  avatar_url?: string | null;
  theme_preference?: ThemePreference | null;
  vibe_weights?: VibeWeights | null;
}
