import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { findUserById, updateUserPreferences } from "@/lib/data-store";
import { ThemePreference, VibeWeights } from "@/types/daulist";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!userId) {
      return NextResponse.json({ user: null });
    }

    const user = await findUserById(userId);
    return NextResponse.json({ user });
  } catch (err) {
    console.error("GET /api/user/preferences error:", err);
    return NextResponse.json(
      { error: "Gagal memuat preferensi pengguna." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as {
      theme_preference?: ThemePreference | null;
      vibe_weights?: VibeWeights | null;
      mergeVibeWeights?: boolean;
    };

    const updated = await updateUserPreferences(userId, {
      theme_preference: body.theme_preference,
      vibe_weights: body.vibe_weights,
      mergeVibeWeights: body.mergeVibeWeights,
    });

    if (!updated) {
      return NextResponse.json({ error: "User tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("PATCH /api/user/preferences error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan preferensi pengguna." },
      { status: 500 }
    );
  }
}
