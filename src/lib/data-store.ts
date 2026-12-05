import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { SEED_PLAYLISTS, SEED_USERS } from "@/lib/seed-data";
import {
  PlaylistDTO,
  ThemePreference,
  TrackItem,
  UserProfileDTO,
  VibeWeights,
} from "@/types/daulist";

interface LocalUserRecord extends UserProfileDTO {
  password_hash?: string | null;
  created_at: string;
}

interface LocalFavoriteRecord {
  id: string;
  user_id: string;
  playlist_id: string;
  created_at: string;
}

interface LocalDbShape {
  users: LocalUserRecord[];
  playlists: PlaylistDTO[];
  favorites: LocalFavoriteRecord[];
}

const LOCAL_DB_PATH = path.join(process.cwd(), ".daulist-local-db.json");

let memoryFallback: LocalDbShape | null = null;
let dbSeededOnce = false;

function buildInitialLocalDb(): LocalDbShape {
  const defaultHash = bcrypt.hashSync("daulist123", 10);
  return {
    users: SEED_USERS.map((u) => ({
      id: u.id,
      email: u.email,
      username: u.username,
      avatar_url: u.avatar_url,
      theme_preference: u.theme_preference,
      vibe_weights: u.vibe_weights,
      password_hash: defaultHash,
      created_at: new Date().toISOString(),
    })),
    playlists: SEED_PLAYLISTS,
    favorites: [],
  };
}

function readLocalDb(): LocalDbShape {
  if (memoryFallback) return memoryFallback;
  try {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      const raw = fs.readFileSync(LOCAL_DB_PATH, "utf-8");
      const parsed = JSON.parse(raw) as LocalDbShape;
      memoryFallback = parsed;
      return parsed;
    }
  } catch {
    // ignore read error on read-only FS
  }
  const initial = buildInitialLocalDb();
  writeLocalDb(initial);
  return initial;
}

function writeLocalDb(data: LocalDbShape): void {
  memoryFallback = data;
  try {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch {
    // Safe no-op in serverless read-only environments
  }
}

async function ensurePostgresSeeded(): Promise<void> {
  if (!prisma || dbSeededOnce) return;
  dbSeededOnce = true;
  try {
    const count = await prisma.playlist.count();
    if (count > 0) return;

    const defaultHash = await bcrypt.hash("daulist123", 10);
    for (const u of SEED_USERS) {
      await prisma.user.upsert({
        where: { email: u.email },
        update: {},
        create: {
          id: u.id,
          email: u.email,
          username: u.username,
          password_hash: defaultHash,
          avatar_url: u.avatar_url ?? null,
          theme_preference: (u.theme_preference ?? undefined) as object | undefined,
          vibe_weights: (u.vibe_weights ?? {}) as object,
        },
      });
    }

    for (const pl of SEED_PLAYLISTS) {
      await prisma.playlist.upsert({
        where: { id: pl.id },
        update: {},
        create: {
          id: pl.id,
          user_id: pl.user_id,
          spotify_url: pl.spotify_url,
          title: pl.title,
          description: pl.description,
          cover_image_url: pl.cover_image_url,
          genre: pl.genre,
          vibe_tags: pl.vibe_tags,
          tracks: pl.tracks as unknown as object,
          likes_count: pl.likes_count,
          created_at: new Date(pl.created_at),
        },
      });
    }
  } catch (err) {
    console.error("Postgres lazy seed warning:", err);
  }
}

function mapPrismaPlaylist(
  row: {
    id: string;
    user_id: string;
    spotify_url: string;
    title: string;
    description: string;
    cover_image_url: string;
    genre: string;
    vibe_tags: string[];
    tracks: unknown;
    likes_count: number;
    created_at: Date;
    user: { id: string; username: string; avatar_url: string | null };
  },
  favoritedIds: Set<string>
): PlaylistDTO {
  return {
    id: row.id,
    user_id: row.user_id,
    spotify_url: row.spotify_url,
    title: row.title,
    description: row.description,
    cover_image_url: row.cover_image_url,
    genre: row.genre,
    vibe_tags: row.vibe_tags,
    tracks: Array.isArray(row.tracks) ? (row.tracks as TrackItem[]) : [],
    likes_count: row.likes_count,
    created_at: row.created_at.toISOString(),
    author: {
      id: row.user.id,
      username: row.user.username,
      avatar_url: row.user.avatar_url,
    },
    isFavorited: favoritedIds.has(row.id),
  };
}

export async function findUserByEmail(
  email: string
): Promise<(UserProfileDTO & { password_hash?: string | null }) | null> {
  const normalized = email.trim().toLowerCase();
  if (prisma) {
    await ensurePostgresSeeded();
    const user = await prisma.user.findUnique({ where: { email: normalized } });
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      avatar_url: user.avatar_url,
      password_hash: user.password_hash,
      theme_preference: (user.theme_preference as ThemePreference | null) ?? null,
      vibe_weights: (user.vibe_weights as VibeWeights | null) ?? {},
    };
  }

  const db = readLocalDb();
  return db.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export async function findUserById(id: string): Promise<UserProfileDTO | null> {
  if (prisma) {
    await ensurePostgresSeeded();
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      avatar_url: user.avatar_url,
      theme_preference: (user.theme_preference as ThemePreference | null) ?? null,
      vibe_weights: (user.vibe_weights as VibeWeights | null) ?? {},
    };
  }

  const db = readLocalDb();
  const user = db.users.find((u) => u.id === id);
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    avatar_url: user.avatar_url,
    theme_preference: user.theme_preference ?? null,
    vibe_weights: user.vibe_weights ?? {},
  };
}

export async function createOrGetOAuthUser(input: {
  email: string;
  username: string;
  avatar_url?: string | null;
}): Promise<UserProfileDTO> {
  const existing = await findUserByEmail(input.email);
  if (existing) return existing;

  const normalized = input.email.trim().toLowerCase();
  if (prisma) {
    const created = await prisma.user.create({
      data: {
        email: normalized,
        username: input.username.trim() || normalized.split("@")[0],
        avatar_url: input.avatar_url ?? null,
        vibe_weights: {},
      },
    });
    return {
      id: created.id,
      email: created.email,
      username: created.username,
      avatar_url: created.avatar_url,
      theme_preference: null,
      vibe_weights: {},
    };
  }

  const db = readLocalDb();
  const newUser: LocalUserRecord = {
    id: `user_${Date.now().toString(36)}`,
    email: normalized,
    username: input.username.trim() || normalized.split("@")[0],
    avatar_url: input.avatar_url ?? null,
    theme_preference: null,
    vibe_weights: {},
    created_at: new Date().toISOString(),
  };
  db.users.push(newUser);
  writeLocalDb(db);
  return newUser;
}

export async function registerUser(input: {
  email: string;
  username: string;
  password: string;
}): Promise<UserProfileDTO> {
  const normalized = input.email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(input.password, 10);

  if (prisma) {
    await ensurePostgresSeeded();
    const created = await prisma.user.create({
      data: {
        email: normalized,
        username: input.username.trim(),
        password_hash: passwordHash,
        vibe_weights: {},
      },
    });
    return {
      id: created.id,
      email: created.email,
      username: created.username,
      avatar_url: created.avatar_url,
      theme_preference: null,
      vibe_weights: {},
    };
  }

  const db = readLocalDb();
  const newUser: LocalUserRecord = {
    id: `user_${Date.now().toString(36)}`,
    email: normalized,
    username: input.username.trim(),
    password_hash: passwordHash,
    avatar_url: null,
    theme_preference: null,
    vibe_weights: {},
    created_at: new Date().toISOString(),
  };
  db.users.push(newUser);
  writeLocalDb(db);
  return newUser;
}

export async function updateUserPreferences(
  userId: string,
  patch: {
    theme_preference?: ThemePreference | null;
    vibe_weights?: VibeWeights | null;
    mergeVibeWeights?: boolean;
  }
): Promise<UserProfileDTO | null> {
  if (prisma) {
    const current = await prisma.user.findUnique({ where: { id: userId } });
    if (!current) return null;

    let nextWeights = (current.vibe_weights as VibeWeights | null) ?? {};
    if (patch.vibe_weights) {
      if (patch.mergeVibeWeights) {
        const merged: VibeWeights = { ...nextWeights };
        for (const [k, v] of Object.entries(patch.vibe_weights)) {
          merged[k] = Number(((merged[k] || 0) + (Number(v) || 0)).toFixed(2));
        }
        nextWeights = merged;
      } else {
        nextWeights = patch.vibe_weights;
      }
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(patch.theme_preference !== undefined
          ? { theme_preference: patch.theme_preference as unknown as object }
          : {}),
        ...(patch.vibe_weights !== undefined
          ? { vibe_weights: nextWeights as unknown as object }
          : {}),
      },
    });

    return {
      id: updated.id,
      email: updated.email,
      username: updated.username,
      avatar_url: updated.avatar_url,
      theme_preference: (updated.theme_preference as ThemePreference | null) ?? null,
      vibe_weights: (updated.vibe_weights as VibeWeights | null) ?? {},
    };
  }

  const db = readLocalDb();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;

  const current = db.users[idx];
  let nextWeights = current.vibe_weights ?? {};
  if (patch.vibe_weights) {
    if (patch.mergeVibeWeights) {
      const merged: VibeWeights = { ...nextWeights };
      for (const [k, v] of Object.entries(patch.vibe_weights)) {
        merged[k] = Number(((merged[k] || 0) + (Number(v) || 0)).toFixed(2));
      }
      nextWeights = merged;
    } else {
      nextWeights = patch.vibe_weights;
    }
  }

  db.users[idx] = {
    ...current,
    ...(patch.theme_preference !== undefined
      ? { theme_preference: patch.theme_preference }
      : {}),
    ...(patch.vibe_weights !== undefined ? { vibe_weights: nextWeights } : {}),
  };
  writeLocalDb(db);
  return db.users[idx];
}

export async function listPlaylists(userId?: string | null): Promise<PlaylistDTO[]> {
  if (prisma) {
    await ensurePostgresSeeded();
    const [rows, favRows] = await Promise.all([
      prisma.playlist.findMany({
        orderBy: { created_at: "desc" },
        include: {
          user: { select: { id: true, username: true, avatar_url: true } },
        },
      }),
      userId
        ? prisma.favorite.findMany({
            where: { user_id: userId },
            select: { playlist_id: true },
          })
        : Promise.resolve([]),
    ]);

    const favSet = new Set(favRows.map((f) => f.playlist_id));
    return rows.map((row) => mapPrismaPlaylist(row, favSet));
  }

  const db = readLocalDb();
  const favSet = new Set(
    userId
      ? db.favorites.filter((f) => f.user_id === userId).map((f) => f.playlist_id)
      : []
  );

  return [...db.playlists]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .map((pl) => ({
      ...pl,
      isFavorited: favSet.has(pl.id),
    }));
}

export async function createPlaylist(input: {
  userId: string;
  spotify_url: string;
  title: string;
  description: string;
  cover_image_url: string;
  genre: string;
  vibe_tags: string[];
  tracks: TrackItem[];
}): Promise<PlaylistDTO> {
  if (prisma) {
    const created = await prisma.playlist.create({
      data: {
        user_id: input.userId,
        spotify_url: input.spotify_url,
        title: input.title,
        description: input.description,
        cover_image_url: input.cover_image_url,
        genre: input.genre,
        vibe_tags: input.vibe_tags,
        tracks: input.tracks as unknown as object,
      },
      include: {
        user: { select: { id: true, username: true, avatar_url: true } },
      },
    });
    return mapPrismaPlaylist(created, new Set());
  }

  const db = readLocalDb();
  const author = db.users.find((u) => u.id === input.userId) ?? {
    id: input.userId,
    username: "Kurator DauList",
    avatar_url: null,
  };

  const created: PlaylistDTO = {
    id: `pl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    user_id: input.userId,
    spotify_url: input.spotify_url,
    title: input.title,
    description: input.description,
    cover_image_url: input.cover_image_url,
    genre: input.genre,
    vibe_tags: input.vibe_tags,
    tracks: input.tracks,
    likes_count: 0,
    created_at: new Date().toISOString(),
    author: {
      id: author.id,
      username: author.username,
      avatar_url: author.avatar_url,
    },
    isFavorited: false,
  };

  db.playlists.unshift(created);
  writeLocalDb(db);
  return created;
}

export async function updatePlaylist(
  playlistId: string,
  userId: string,
  patch: Partial<{
    spotify_url: string;
    title: string;
    description: string;
    cover_image_url: string;
    genre: string;
    vibe_tags: string[];
    tracks: TrackItem[];
  }>
): Promise<PlaylistDTO | null> {
  if (prisma) {
    const existing = await prisma.playlist.findUnique({
      where: { id: playlistId },
    });
    if (!existing || existing.user_id !== userId) return null;

    const updated = await prisma.playlist.update({
      where: { id: playlistId },
      data: {
        ...(patch.spotify_url !== undefined ? { spotify_url: patch.spotify_url } : {}),
        ...(patch.title !== undefined ? { title: patch.title } : {}),
        ...(patch.description !== undefined ? { description: patch.description } : {}),
        ...(patch.cover_image_url !== undefined
          ? { cover_image_url: patch.cover_image_url }
          : {}),
        ...(patch.genre !== undefined ? { genre: patch.genre } : {}),
        ...(patch.vibe_tags !== undefined ? { vibe_tags: patch.vibe_tags } : {}),
        ...(patch.tracks !== undefined
          ? { tracks: patch.tracks as unknown as object }
          : {}),
      },
      include: {
        user: { select: { id: true, username: true, avatar_url: true } },
      },
    });
    return mapPrismaPlaylist(updated, new Set());
  }

  const db = readLocalDb();
  const idx = db.playlists.findIndex((p) => p.id === playlistId);
  if (idx === -1 || db.playlists[idx].user_id !== userId) return null;

  db.playlists[idx] = {
    ...db.playlists[idx],
    ...patch,
  };
  writeLocalDb(db);
  return db.playlists[idx];
}

export async function deletePlaylist(
  playlistId: string,
  userId: string
): Promise<boolean> {
  if (prisma) {
    const existing = await prisma.playlist.findUnique({
      where: { id: playlistId },
    });
    if (!existing || existing.user_id !== userId) return false;
    await prisma.playlist.delete({ where: { id: playlistId } });
    return true;
  }

  const db = readLocalDb();
  const existing = db.playlists.find((p) => p.id === playlistId);
  if (!existing || existing.user_id !== userId) return false;
  db.playlists = db.playlists.filter((p) => p.id !== playlistId);
  db.favorites = db.favorites.filter((f) => f.playlist_id !== playlistId);
  writeLocalDb(db);
  return true;
}

export async function toggleFavorite(
  userId: string,
  playlistId: string
): Promise<{ isFavorited: boolean; likes_count: number } | null> {
  if (prisma) {
    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId },
    });
    if (!playlist) return null;

    const existing = await prisma.favorite.findUnique({
      where: { user_id_playlist_id: { user_id: userId, playlist_id: playlistId } },
    });

    if (existing) {
      const [, updatedPl] = await prisma.$transaction([
        prisma.favorite.delete({ where: { id: existing.id } }),
        prisma.playlist.update({
          where: { id: playlistId },
          data: { likes_count: Math.max(0, playlist.likes_count - 1) },
        }),
      ]);
      return { isFavorited: false, likes_count: updatedPl.likes_count };
    }

    const [, updatedPl] = await prisma.$transaction([
      prisma.favorite.create({
        data: { user_id: userId, playlist_id: playlistId },
      }),
      prisma.playlist.update({
        where: { id: playlistId },
        data: { likes_count: playlist.likes_count + 1 },
      }),
    ]);
    return { isFavorited: true, likes_count: updatedPl.likes_count };
  }

  const db = readLocalDb();
  const plIdx = db.playlists.findIndex((p) => p.id === playlistId);
  if (plIdx === -1) return null;

  const favIdx = db.favorites.findIndex(
    (f) => f.user_id === userId && f.playlist_id === playlistId
  );

  if (favIdx !== -1) {
    db.favorites.splice(favIdx, 1);
    db.playlists[plIdx].likes_count = Math.max(
      0,
      db.playlists[plIdx].likes_count - 1
    );
    writeLocalDb(db);
    return {
      isFavorited: false,
      likes_count: db.playlists[plIdx].likes_count,
    };
  }

  db.favorites.push({
    id: `fav_${Date.now().toString(36)}`,
    user_id: userId,
    playlist_id: playlistId,
    created_at: new Date().toISOString(),
  });
  db.playlists[plIdx].likes_count += 1;
  writeLocalDb(db);
  return {
    isFavorited: true,
    likes_count: db.playlists[plIdx].likes_count,
  };
}
