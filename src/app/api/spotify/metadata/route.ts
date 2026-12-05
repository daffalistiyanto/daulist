import { NextResponse } from "next/server";
import { TrackItem } from "@/types/daulist";

function extractPlaylistId(url: string): string | null {
  const trimmed = url.trim();
  const uriMatch = trimmed.match(/^spotify:playlist:([a-zA-Z0-9]+)/);
  if (uriMatch) return uriMatch[1];

  const webMatch = trimmed.match(
    /open\.spotify\.com\/(?:intl-[a-z]+\/)?playlist\/([a-zA-Z0-9]+)/
  );
  return webMatch ? webMatch[1] : null;
}

function formatMs(ms?: number): string {
  if (!ms || ms <= 0) return "03:30";
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

async function fetchViaSpotifyWebApi(playlistId: string) {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
    },
    body: "grant_type=client_credentials",
  });
  if (!tokenRes.ok) return null;
  const tokenJson = (await tokenRes.json()) as { access_token?: string };
  if (!tokenJson.access_token) return null;

  const plRes = await fetch(
    `https://api.spotify.com/v1/playlists/${playlistId}?market=ID`,
    {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    }
  );
  if (!plRes.ok) return null;
  const data = (await plRes.json()) as {
    name?: string;
    description?: string;
    images?: Array<{ url: string }>;
    tracks?: {
      items?: Array<{
        track?: {
          name?: string;
          duration_ms?: number;
          preview_url?: string | null;
          artists?: Array<{ name?: string }>;
          album?: { name?: string; images?: Array<{ url: string }> };
        };
      }>;
    };
  };

  const tracks: TrackItem[] = (data.tracks?.items ?? [])
    .filter((item) => item.track?.name)
    .slice(0, 30)
    .map((item, idx) => {
      const t = item.track!;
      return {
        number: idx + 1,
        title: t.name || "Untitled",
        artist:
          t.artists?.map((a) => a.name).filter(Boolean).join(", ") ||
          "Unknown Artist",
        album: t.album?.name || data.name || "Single",
        duration: formatMs(t.duration_ms),
        durationMs: t.duration_ms,
        coverUrl: t.album?.images?.[2]?.url || t.album?.images?.[0]?.url,
        previewUrl: t.preview_url ?? undefined,
      };
    });

  return {
    title: data.name || "Spotify Playlist",
    description: (data.description || "").replace(/<[^>]+>/g, ""),
    cover_image_url: data.images?.[0]?.url || "",
    tracks,
    source: "spotify-api" as const,
  };
}

async function fetchViaEmbedAndOEmbed(spotifyUrl: string, playlistId: string) {
  let title = "";
  let cover_image_url = "";
  let description = "";
  let tracks: TrackItem[] = [];

  // 1) Try Spotify Embed page JSON (__NEXT_DATA__) which often includes full tracklist
  try {
    const embedRes = await fetch(
      `https://open.spotify.com/embed/playlist/${playlistId}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      }
    );
    if (embedRes.ok) {
      const html = await embedRes.text();
      const nextDataMatch = html.match(
        /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/
      );
      if (nextDataMatch?.[1]) {
        const parsed = JSON.parse(nextDataMatch[1]) as {
          props?: {
            pageProps?: {
              state?: {
                data?: {
                  entity?: {
                    name?: string;
                    title?: string;
                    subtitle?: string;
                    coverArt?: { sources?: Array<{ url?: string }> };
                    trackList?: Array<{
                      title?: string;
                      subtitle?: string;
                      duration?: number;
                      audioPreview?: { url?: string };
                    }>;
                  };
                };
              };
            };
          };
        };
        const entity = parsed.props?.pageProps?.state?.data?.entity;
        if (entity) {
          title = entity.name || entity.title || "";
          description = entity.subtitle || "";
          cover_image_url = entity.coverArt?.sources?.[0]?.url || "";
          if (Array.isArray(entity.trackList)) {
            tracks = entity.trackList.slice(0, 30).map((tr, idx) => ({
              number: idx + 1,
              title: tr.title || `Track ${idx + 1}`,
              artist: tr.subtitle || "Spotify Artist",
              album: title || "Spotify Playlist",
              duration: formatMs(tr.duration),
              durationMs: tr.duration,
              previewUrl: tr.audioPreview?.url,
            }));
          }
        }
      }
    }
  } catch {
    // continue to oEmbed fallback
  }

  // 2) Try official Spotify oEmbed endpoint for reliable title + cover
  if (!title || !cover_image_url) {
    try {
      const oembedRes = await fetch(
        `https://open.spotify.com/oembed?url=${encodeURIComponent(spotifyUrl)}`
      );
      if (oembedRes.ok) {
        const oembed = (await oembedRes.json()) as {
          title?: string;
          thumbnail_url?: string;
        };
        if (!title && oembed.title) title = oembed.title;
        if (!cover_image_url && oembed.thumbnail_url) {
          cover_image_url = oembed.thumbnail_url;
        }
      }
    } catch {
      // ignore
    }
  }

  if (!title && tracks.length === 0) {
    return null;
  }

  return {
    title: title || "Kurasi Spotify Playlist",
    description,
    cover_image_url,
    tracks,
    source: "spotify-oembed" as const,
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { url?: string };
    const url = body.url?.trim() ?? "";

    const playlistId = extractPlaylistId(url);
    if (!playlistId) {
      return NextResponse.json(
        {
          error:
            "Format link tidak valid. Gunakan link playlist Spotify seperti https://open.spotify.com/playlist/...",
        },
        { status: 400 }
      );
    }

    const canonicalUrl = `https://open.spotify.com/playlist/${playlistId}`;

    // Try official Spotify API first if credentials exist
    const apiResult = await fetchViaSpotifyWebApi(playlistId);
    if (apiResult) {
      return NextResponse.json({
        playlistId,
        spotify_url: canonicalUrl,
        ...apiResult,
      });
    }

    // Fallback to Spotify Embed + oEmbed extraction
    const embedResult = await fetchViaEmbedAndOEmbed(canonicalUrl, playlistId);
    if (embedResult) {
      return NextResponse.json({
        playlistId,
        spotify_url: canonicalUrl,
        ...embedResult,
      });
    }

    return NextResponse.json(
      {
        error:
          "Tidak dapat mengambil metadata otomatis dari link ini (pastikan playlist bersifat Publik atau isi detail secara manual).",
      },
      { status: 422 }
    );
  } catch (err) {
    console.error("POST /api/spotify/metadata error:", err);
    return NextResponse.json(
      { error: "Gagal mengambil data playlist dari Spotify." },
      { status: 500 }
    );
  }
}
