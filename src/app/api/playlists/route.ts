import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createPlaylist, listPlaylists } from "@/lib/data-store";
import { TrackItem } from "@/types/daulist";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string } | undefined)?.id ?? null;
    const playlists = await listPlaylists(userId);
    return NextResponse.json({ playlists });
  } catch (err) {
    console.error("GET /api/playlists error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar playlist." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!userId) {
      return NextResponse.json(
        { error: "Autentikasi diperlukan untuk mengunggah playlist." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      spotify_url?: string;
      title?: string;
      description?: string;
      cover_image_url?: string;
      genre?: string;
      vibe_tags?: string[];
      tracks?: TrackItem[];
    };

    const title = body.title?.trim() ?? "";
    const spotify_url = body.spotify_url?.trim() ?? "";
    const description = body.description?.trim() ?? "";
    const genre = body.genre?.trim() ?? "";
    const cover_image_url =
      body.cover_image_url?.trim() ||
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=85";

    if (!title || !spotify_url || !genre) {
      return NextResponse.json(
        { error: "Judul, link Spotify, dan genre wajib diisi." },
        { status: 400 }
      );
    }

    const cleanTags = Array.isArray(body.vibe_tags)
      ? body.vibe_tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 8)
      : [];

    const cleanTracks: TrackItem[] = Array.isArray(body.tracks)
      ? body.tracks
          .filter((t) => t && t.title?.trim())
          .map((t, idx) => ({
            number: idx + 1,
            title: String(t.title).trim(),
            artist: String(t.artist || "Unknown Artist").trim(),
            album: String(t.album || title).trim(),
            duration: String(t.duration || "03:30").trim(),
            coverUrl: t.coverUrl,
            previewUrl: t.previewUrl,
          }))
      : [];

    const playlist = await createPlaylist({
      userId,
      spotify_url,
      title,
      description:
        description ||
        "Kurasi playlist pilihan untuk menemani suasana terbaikmu.",
      cover_image_url,
      genre,
      vibe_tags: cleanTags,
      tracks:
        cleanTracks.length > 0
          ? cleanTracks
          : [
              {
                number: 1,
                title: "Opening Track",
                artist: "Spotify Curator",
                album: title,
                duration: "03:40",
              },
            ],
    });

    return NextResponse.json({ playlist }, { status: 201 });
  } catch (err) {
    console.error("POST /api/playlists error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan playlist baru." },
      { status: 500 }
    );
  }
}
