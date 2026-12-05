import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { deletePlaylist, updatePlaylist } from "@/lib/data-store";
import { TrackItem } from "@/types/daulist";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = (await request.json()) as Partial<{
      spotify_url: string;
      title: string;
      description: string;
      cover_image_url: string;
      genre: string;
      vibe_tags: string[];
      tracks: TrackItem[];
    }>;

    const updated = await updatePlaylist(id, userId, body);
    if (!updated) {
      return NextResponse.json(
        { error: "Playlist tidak ditemukan atau Anda bukan pemiliknya." },
        { status: 404 }
      );
    }

    return NextResponse.json({ playlist: updated });
  } catch (err) {
    console.error("PATCH /api/playlists/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui playlist." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const deleted = await deletePlaylist(id, userId);
    if (!deleted) {
      return NextResponse.json(
        { error: "Playlist tidak ditemukan atau Anda bukan pemiliknya." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/playlists/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus playlist." },
      { status: 500 }
    );
  }
}
