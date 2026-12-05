import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { toggleFavorite } from "@/lib/data-store";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!userId) {
      return NextResponse.json(
        { error: "Silakan masuk untuk menyimpan playlist ke favorit." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as { playlistId?: string };
    const playlistId = body.playlistId?.trim();
    if (!playlistId) {
      return NextResponse.json(
        { error: "playlistId wajib disertakan." },
        { status: 400 }
      );
    }

    const result = await toggleFavorite(userId, playlistId);
    if (!result) {
      return NextResponse.json(
        { error: "Playlist tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("POST /api/favorites error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status favorit." },
      { status: 500 }
    );
  }
}
