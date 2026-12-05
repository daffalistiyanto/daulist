"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Compass,
  Disc3,
  Heart,
  ListMusic,
  Loader2,
  Plus,
  SearchX,
} from "lucide-react";
import { PlaylistDTO, VibeWeights } from "@/types/daulist";
import {
  addVibeInteraction,
  computePlaylistVibeScore,
  InteractionType,
  selectSmartShuffle,
} from "@/lib/vibe-algorithm";
import { SidebarNav, NavTab } from "@/components/SidebarNav";
import { TopBar } from "@/components/TopBar";
import { GenreFilterBar } from "@/components/GenreFilterBar";
import { SmartShuffleSection } from "@/components/SmartShuffleSection";
import { PlaylistCard } from "@/components/PlaylistCard";
import { PlaylistDetailModal } from "@/components/PlaylistDetailModal";
import { ThemeSettingsView } from "@/components/ThemeSettingsView";
import { UploadPlaylistModal } from "@/components/UploadPlaylistModal";
import { AuthModal, PendingAuthReason } from "@/components/AuthModal";
import { MiniPlayerBar } from "@/components/MiniPlayerBar";
import { useTheme } from "@/components/Providers";

const GUEST_VIBE_KEY = "daulist_guest_vibe_weights_v1";

export function DauListApp() {
  const { data: session, status } = useSession();
  const { theme } = useTheme();
  const isGuest = status !== "authenticated";
  const currentUserId = (session?.user as { id?: string } | undefined)?.id ?? null;
  const currentUserName = session?.user?.name ?? null;
  const currentUserAvatar = session?.user?.image ?? null;

  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [playlists, setPlaylists] = useState<PlaylistDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("Semua");

  const [vibeWeights, setVibeWeights] = useState<VibeWeights>({});
  const [shuffleSeed, setShuffleSeed] = useState(1);
  const [previousSpotlightIds, setPreviousSpotlightIds] = useState<string[]>([]);

  const [detailPlaylist, setDetailPlaylist] = useState<PlaylistDTO | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState<PlaylistDTO | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authReason, setAuthReason] = useState<PendingAuthReason>({
    type: "general",
  });
  const [pendingAction, setPendingAction] = useState<PendingAuthReason | null>(
    null
  );

  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  // Load playlists & handle ?playlist=<id> deep-link
  const fetchPlaylists = useCallback(async () => {
    try {
      const res = await fetch("/api/playlists", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { playlists?: PlaylistDTO[] };
      if (Array.isArray(data.playlists)) {
        setPlaylists(data.playlists);
        const params = new URLSearchParams(window.location.search);
        const sharedId = params.get("playlist");
        if (sharedId) {
          const found = data.playlists.find((p) => p.id === sharedId);
          if (found) setDetailPlaylist(found);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) fetchPlaylists();
    });
    return () => {
      active = false;
    };
  }, [fetchPlaylists, status]);

  // Load guest vibe weights from localStorage or sync to DB on login
  useEffect(() => {
    if (status === "loading") return;

    let active = true;

    if (status === "unauthenticated") {
      Promise.resolve().then(() => {
        if (!active) return;
        try {
          const raw = localStorage.getItem(GUEST_VIBE_KEY);
          if (raw) {
            setVibeWeights(JSON.parse(raw) as VibeWeights);
          }
        } catch {
          // ignore
        }
      });
      return () => {
        active = false;
      };
    }

    // Authenticated: sync guest localStorage vibe_weights + theme_preference into DB
    const syncUser = async () => {
      let guestWeights: VibeWeights | null = null;
      try {
        const raw = localStorage.getItem(GUEST_VIBE_KEY);
        if (raw) {
          guestWeights = JSON.parse(raw) as VibeWeights;
        }
      } catch {
        // ignore
      }

      try {
        if (guestWeights && Object.keys(guestWeights).length > 0) {
          const patchRes = await fetch("/api/user/preferences", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              vibe_weights: guestWeights,
              mergeVibeWeights: true,
              theme_preference: theme,
            }),
          });
          if (patchRes.ok) {
            localStorage.removeItem(GUEST_VIBE_KEY);
            const json = (await patchRes.json()) as {
              user?: { vibe_weights?: VibeWeights | null };
            };
            if (active && json.user?.vibe_weights) {
              setVibeWeights(json.user.vibe_weights);
            }
            return;
          }
        }

        const res = await fetch("/api/user/preferences");
        if (res.ok) {
          const json = (await res.json()) as {
            user?: { vibe_weights?: VibeWeights | null };
          };
          if (active && json.user?.vibe_weights) {
            setVibeWeights(json.user.vibe_weights);
          }
        }
      } catch {
        // ignore
      }
    };

    syncUser();
    return () => {
      active = false;
    };
  }, [status, theme]);

  // Track user interaction for Smart Shuffle Vibe learning
  const recordInteraction = useCallback(
    (playlist: PlaylistDTO, type: InteractionType) => {
      setVibeWeights((prev) => {
        const next = addVibeInteraction(
          prev,
          playlist.genre,
          playlist.vibe_tags,
          type
        );
        if (isGuest) {
          try {
            localStorage.setItem(GUEST_VIBE_KEY, JSON.stringify(next));
          } catch {
            // ignore
          }
        } else {
          fetch("/api/user/preferences", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ vibe_weights: next }),
          }).catch(() => {});
        }
        return next;
      });
    },
    [isGuest]
  );

  // Favorite toggle (protected for Guest)
  const executeToggleFavorite = useCallback(
    async (playlist: PlaylistDTO) => {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playlistId: playlist.id }),
      });
      if (!res.ok) {
        showToast("Gagal memperbarui favorit.");
        return;
      }
      const data = (await res.json()) as {
        isFavorited: boolean;
        likes_count: number;
      };

      setPlaylists((prev) =>
        prev.map((p) =>
          p.id === playlist.id
            ? {
                ...p,
                isFavorited: data.isFavorited,
                likes_count: data.likes_count,
              }
            : p
        )
      );
      setDetailPlaylist((curr) =>
        curr && curr.id === playlist.id
          ? {
              ...curr,
              isFavorited: data.isFavorited,
              likes_count: data.likes_count,
            }
          : curr
      );

      if (data.isFavorited) {
        recordInteraction(playlist, "favorite");
        showToast(`"${playlist.title}" disimpan ke Favorit Saya!`);
      } else {
        showToast(`"${playlist.title}" dihapus dari Favorit.`);
      }
    },
    [recordInteraction, showToast]
  );

  const handleToggleFavorite = useCallback(
    (playlist: PlaylistDTO) => {
      if (isGuest) {
        const reason: PendingAuthReason = {
          type: "favorite",
          playlistId: playlist.id,
          playlistTitle: playlist.title,
        };
        setAuthReason(reason);
        setPendingAction(reason);
        setAuthModalOpen(true);
        return;
      }
      executeToggleFavorite(playlist);
    },
    [executeToggleFavorite, isGuest]
  );

  const handleUploadClick = useCallback(() => {
    if (isGuest) {
      const reason: PendingAuthReason = { type: "upload" };
      setAuthReason(reason);
      setPendingAction(reason);
      setAuthModalOpen(true);
      return;
    }
    setEditingPlaylist(null);
    setUploadOpen(true);
  }, [isGuest]);

  const handleAuthSuccess = useCallback(async () => {
    setAuthModalOpen(false);
    await fetchPlaylists();

    if (pendingAction?.type === "upload") {
      setEditingPlaylist(null);
      setUploadOpen(true);
    } else if (pendingAction?.type === "favorite") {
      const target = playlists.find((p) => p.id === pendingAction.playlistId);
      if (target) {
        await executeToggleFavorite(target);
      }
    }
    setPendingAction(null);
  }, [executeToggleFavorite, fetchPlaylists, pendingAction, playlists]);

  const handleOpenDetail = useCallback(
    (playlist: PlaylistDTO) => {
      recordInteraction(playlist, "view");
      const score = computePlaylistVibeScore(playlist, vibeWeights);
      setDetailPlaylist({
        ...playlist,
        matchScore: score >= 60 ? score : playlist.matchScore,
      });
    },
    [recordInteraction, vibeWeights]
  );

  const handleDeletePlaylist = useCallback(
    async (playlist: PlaylistDTO) => {
      const confirmed = window.confirm(
        `Hapus playlist "${playlist.title}" secara permanen?`
      );
      if (!confirmed) return;
      const res = await fetch(`/api/playlists/${playlist.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Gagal menghapus playlist.");
        return;
      }
      setPlaylists((prev) => prev.filter((p) => p.id !== playlist.id));
      showToast(`Playlist "${playlist.title}" telah dihapus.`);
    },
    [showToast]
  );

  // Smart Shuffle Spotlight computation
  const smartShuffle = useMemo(() => {
    void shuffleSeed;
    return selectSmartShuffle(playlists, vibeWeights, 4, previousSpotlightIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playlists, shuffleSeed]);

  const handleRefreshShuffle = () => {
    setPreviousSpotlightIds(smartShuffle.items.map((p) => p.id));
    setShuffleSeed((s) => s + 1);
  };

  // Real-time search + genre filter
  const filteredPlaylists = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return playlists
      .filter((pl) => {
        if (selectedGenre !== "Semua" && pl.genre !== selectedGenre) {
          return false;
        }
        if (!q) return true;

        const matchTitle = pl.title.toLowerCase().includes(q);
        const matchGenre = pl.genre.toLowerCase().includes(q);
        const matchAuthor = pl.author.username.toLowerCase().includes(q);
        const matchTags = pl.vibe_tags.some((t) =>
          t.toLowerCase().includes(q)
        );
        const matchTracks = pl.tracks.some(
          (tr) =>
            tr.title.toLowerCase().includes(q) ||
            tr.artist.toLowerCase().includes(q)
        );
        return (
          matchTitle || matchGenre || matchAuthor || matchTags || matchTracks
        );
      })
      .map((pl) => {
        const score = computePlaylistVibeScore(pl, vibeWeights);
        return score >= 65
          ? { ...pl, matchScore: score, matchReason: "vibe" as const }
          : pl;
      });
  }, [playlists, searchQuery, selectedGenre, vibeWeights]);

  const favoritePlaylists = useMemo(
    () => playlists.filter((p) => p.isFavorited),
    [playlists]
  );

  const myPlaylists = useMemo(
    () =>
      currentUserId
        ? playlists.filter((p) => p.user_id === currentUserId)
        : [],
    [currentUserId, playlists]
  );

  return (
    <div
      className="min-h-screen flex"
      style={{
        backgroundColor: "var(--bg-primary)",
        color: "var(--text-primary)",
      }}
    >
      <SidebarNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        vibeWeights={vibeWeights}
        favoritesCount={favoritePlaylists.length}
        myPlaylistsCount={myPlaylists.length}
        isGuest={isGuest}
      />

      <div className="flex-1 lg:pl-72 flex flex-col min-w-0 pb-24 lg:pb-12">
        <TopBar
          userName={currentUserName}
          userAvatar={currentUserAvatar}
          isGuest={isGuest}
          searchQuery={searchQuery}
          onSearchChange={(val) => {
            setSearchQuery(val);
            if (activeTab === "theme" && val.trim()) {
              setActiveTab("home");
            }
          }}
          onUploadClick={handleUploadClick}
          onLoginClick={() => {
            setAuthReason({ type: "general" });
            setPendingAction(null);
            setAuthModalOpen(true);
          }}
          onLogoutClick={() => {
            signOut({ redirect: false });
            showToast("Kamu telah keluar dari akun.");
          }}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 space-y-8">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3">
              <Loader2
                className="w-8 h-8 animate-spin"
                style={{ color: "var(--accent-primary)" }}
              />
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Memuat kurasi playlist komunitas DauList...
              </p>
            </div>
          ) : activeTab === "theme" ? (
            <ThemeSettingsView />
          ) : activeTab === "favorites" ? (
            <section className="space-y-5">
              <div>
                <h1 className="text-2xl font-extrabold flex items-center gap-2.5">
                  <Heart
                    className="w-6 h-6"
                    style={{ color: "var(--accent-primary)" }}
                  />
                  Favorit Saya
                </h1>
                <p
                  className="text-sm mt-1"
                  style={{ color: "var(--text-muted)" }}
                >
                  Koleksi playlist Spotify pilihan komunitas yang kamu simpan.
                </p>
              </div>

              {isGuest ? (
                <div
                  className="rounded-3xl border p-8 text-center max-w-lg mx-auto space-y-4"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  <Heart
                    className="w-10 h-10 mx-auto"
                    style={{ color: "var(--accent-primary)" }}
                  />
                  <h2 className="text-lg font-bold">
                    Simpan Playlist Favoritmu
                  </h2>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Masuk ke akun DauList untuk menyimpan dan menyinkronkan daftar playlist favoritmu secara permanen.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthReason({ type: "general" });
                      setAuthModalOpen(true);
                    }}
                    className="px-6 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
                    style={{
                      backgroundColor: "var(--accent-primary)",
                      color: "var(--accent-text)",
                    }}
                  >
                    Masuk atau Daftar Gratis
                  </button>
                </div>
              ) : favoritePlaylists.length === 0 ? (
                <div
                  className="rounded-3xl border p-8 text-center space-y-3"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  <Disc3
                    className="w-10 h-10 mx-auto"
                    style={{ color: "var(--text-muted)" }}
                  />
                  <h2 className="text-base font-bold">
                    Belum ada playlist favorit
                  </h2>
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                    Tekan ikon hati pada playlist mana pun di Beranda untuk menyimpannya di sini.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("home")}
                    className="px-5 py-2 rounded-xl text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor: "var(--accent-primary)",
                      color: "var(--accent-text)",
                    }}
                  >
                    Jelajah Beranda
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {favoritePlaylists.map((pl) => (
                    <PlaylistCard
                      key={pl.id}
                      playlist={pl}
                      isGuest={isGuest}
                      onOpenDetail={handleOpenDetail}
                      onToggleFavorite={handleToggleFavorite}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : activeTab === "mine" ? (
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-extrabold flex items-center gap-2.5">
                    <ListMusic
                      className="w-6 h-6"
                      style={{ color: "var(--accent-primary)" }}
                    />
                    Playlist Saya
                  </h1>
                  <p
                    className="text-sm mt-1"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Kelola playlist Spotify yang pernah kamu bagikan ke DauList.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleUploadClick}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer self-start"
                  style={{
                    backgroundColor: "var(--accent-primary)",
                    color: "var(--accent-text)",
                  }}
                >
                  <Plus className="w-4 h-4" />
                  Upload Playlist Baru
                </button>
              </div>

              {isGuest ? (
                <div
                  className="rounded-3xl border p-8 text-center max-w-lg mx-auto space-y-4"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  <ListMusic
                    className="w-10 h-10 mx-auto"
                    style={{ color: "var(--accent-primary)" }}
                  />
                  <h2 className="text-lg font-bold">
                    Bagikan Kurasi Musikmu
                  </h2>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Masuk untuk mengunggah playlist Spotify, menambahkan cerita kurasi, dan memantau jumlah favorit dari komunitas.
                  </p>
                  <button
                    type="button"
                    onClick={handleUploadClick}
                    className="px-6 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
                    style={{
                      backgroundColor: "var(--accent-primary)",
                      color: "var(--accent-text)",
                    }}
                  >
                    Masuk & Mulai Upload
                  </button>
                </div>
              ) : myPlaylists.length === 0 ? (
                <div
                  className="rounded-3xl border p-8 text-center space-y-3"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  <Disc3
                    className="w-10 h-10 mx-auto"
                    style={{ color: "var(--text-muted)" }}
                  />
                  <h2 className="text-base font-bold">
                    Kamu belum mengunggah playlist
                  </h2>
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                    Tempel link playlist Spotify-mu dan tarik otomatis daftar lagunya sekarang!
                  </p>
                  <button
                    type="button"
                    onClick={handleUploadClick}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor: "var(--accent-primary)",
                      color: "var(--accent-text)",
                    }}
                  >
                    + Upload Playlist Pertama
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {myPlaylists.map((pl) => (
                    <PlaylistCard
                      key={pl.id}
                      playlist={pl}
                      isGuest={isGuest}
                      onOpenDetail={handleOpenDetail}
                      onToggleFavorite={handleToggleFavorite}
                      showOwnerActions
                      onEdit={(item) => {
                        setEditingPlaylist(item);
                        setUploadOpen(true);
                      }}
                      onDelete={handleDeletePlaylist}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : (
            /* HOME: Smart Shuffle Spotlight + Genre Chips + Community Grid */
            <>
              {!searchQuery && selectedGenre === "Semua" && (
                <SmartShuffleSection
                  items={smartShuffle.items}
                  mode={smartShuffle.mode}
                  shuffleSeed={shuffleSeed}
                  isGuest={isGuest}
                  onRefresh={handleRefreshShuffle}
                  onOpenDetail={handleOpenDetail}
                  onToggleFavorite={handleToggleFavorite}
                />
              )}

              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h2 className="text-lg sm:text-xl font-extrabold tracking-tight flex items-center gap-2">
                    <Compass
                      className="w-5 h-5"
                      style={{ color: "var(--accent-primary)" }}
                    />
                    Jelajah Komunitas ({filteredPlaylists.length})
                  </h2>
                  {(searchQuery || selectedGenre !== "Semua") && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedGenre("Semua");
                      }}
                      className="text-xs font-bold underline self-start sm:self-auto cursor-pointer"
                      style={{ color: "var(--accent-primary)" }}
                    >
                      Reset Filter & Pencarian
                    </button>
                  )}
                </div>

                <GenreFilterBar
                  selectedGenre={selectedGenre}
                  onSelectGenre={setSelectedGenre}
                />

                {filteredPlaylists.length === 0 ? (
                  <div
                    className="rounded-3xl border p-10 text-center space-y-3"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    <SearchX
                      className="w-10 h-10 mx-auto"
                      style={{ color: "var(--text-muted)" }}
                    />
                    <h3 className="font-bold text-base">
                      Playlist tidak ditemukan
                    </h3>
                    <p
                      className="text-xs sm:text-sm"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Coba kata kunci lain atau ubah filter genre di atas.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredPlaylists.map((pl) => (
                      <PlaylistCard
                        key={pl.id}
                        playlist={pl}
                        isGuest={isGuest}
                        onOpenDetail={handleOpenDetail}
                        onToggleFavorite={handleToggleFavorite}
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      </div>

      {/* Modals & Floating Audio Bar */}
      {detailPlaylist && (
        <PlaylistDetailModal
          key={detailPlaylist.id}
          playlist={detailPlaylist}
          isGuest={isGuest}
          onClose={() => setDetailPlaylist(null)}
          onToggleFavorite={handleToggleFavorite}
          onPlayInteraction={(pl) => recordInteraction(pl, "play")}
        />
      )}

      {uploadOpen && (
        <UploadPlaylistModal
          key={editingPlaylist?.id ?? "new-playlist"}
          isOpen={uploadOpen}
          editingPlaylist={editingPlaylist}
          authorName={currentUserName || "Kurator DauList"}
          authorAvatar={currentUserAvatar}
          onClose={() => {
            setUploadOpen(false);
            setEditingPlaylist(null);
          }}
          onSaved={(saved, isEdit) => {
            setPlaylists((prev) =>
              isEdit
                ? prev.map((p) => (p.id === saved.id ? saved : p))
                : [saved, ...prev]
            );
            showToast(
              isEdit
                ? `Perubahan pada "${saved.title}" disimpan!`
                : `Playlist "${saved.title}" berhasil dipublikasikan!`
            );
          }}
        />
      )}

      {authModalOpen && (
        <AuthModal
          key={authReason.type}
          isOpen={authModalOpen}
          reason={authReason}
          onClose={() => {
            setAuthModalOpen(false);
            setPendingAction(null);
          }}
          onSuccess={handleAuthSuccess}
        />
      )}

      <MiniPlayerBar />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed top-5 right-5 z-[60] px-4 py-3 rounded-2xl border shadow-2xl text-xs sm:text-sm font-bold"
            style={{
              backgroundColor: "var(--accent-primary)",
              color: "var(--accent-text)",
              borderColor: "rgba(255,255,255,0.2)",
            }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
