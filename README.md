# DauList 🎧

**DauList** adalah platform komunitas modern berbasis Next.js (App Router) untuk berbagi, menemukan, dan menyimpan playlist Spotify dengan pengalaman interaktif yang imersif, responsif, dan siap di-deploy ke **Vercel**.

## Fitur Utama

- **Guest Mode & Auth Terproteksi**: Pengunjung langsung bisa menjelajah, mencari, mengganti tema, dan mendengarkan preview. Aksi **Upload Playlist** dan **Simpan Favorit** menampilkan modal autentikasi elegan dan melanjutkan aksi secara otomatis setelah login.
- **Greeting Dinamis Real-Time**: Sapaan otomatis sesuai jam lokal pengguna (Pagi, Siang, Sore, Malam).
- **Global Search Real-Time & Filter Genre**: Pencarian instan berdasarkan judul playlist, genre, creator, vibe tags, maupun judul lagu di dalam playlist.
- **Smart Shuffle Vibe (70/30 Adaptive)**: Dimulai 100% acak murni, lalu mempelajari interaksi (`vibe_weights`) menjadi **70% selaras vibe pengguna + 30% eksplorasi baru**, lengkap dengan indikator kecocokan (`% Cocok dengan Vibe-mu`).
- **Tampilan Detail Ala Spotify**: Poster cover besar dengan *dynamic ambient glow*, cerita kurator, tabel urutan lagu terstruktur, preview audio, dan Spotify embed player.
- **10 Palet Warna Sinematik + Custom Theme Builder**: Dilengkapi Auto-Contrast Checker WCAG dan sinkronisasi ke `localStorage` & database user.
- **Form Upload Interaktif + Live Card Preview**: Tarik otomatis judul, cover, dan tracklist dari link Spotify (`POST /api/spotify/metadata`) atau unggah poster kustom.

## Tech Stack

- **Framework**: Next.js (App Router) + React + TypeScript
- **Styling & Animasi**: Tailwind CSS + Lucide Icons + Framer Motion
- **Database & ORM**: PostgreSQL (Vercel Postgres / Supabase / Neon) + Prisma ORM (`users`, `playlists`, `favorites`)
- **Autentikasi**: NextAuth.js (Email/Password + Google & Spotify OAuth)

## Menjalankan Secara Lokal

```bash
npm install
cp .env.example .env.local
npm run dev
```

Jika `DATABASE_URL` sudah diisi dengan PostgreSQL:

```bash
npx prisma db push
```

> Catatan: Tanpa `DATABASE_URL`, DauList otomatis memakai store lokal (`.daulist-local-db.json`) agar tetap bisa diuji langsung di lokal. Untuk produksi di Vercel, wajib isi `DATABASE_URL`, `DIRECT_URL`, dan `NEXTAUTH_SECRET`.

## Push ke GitHub & Deploy ke Vercel

1. Push repository ini ke branch `main` di GitHub.
2. Import repository di [Vercel](https://vercel.com/new).
3. Tambahkan Environment Variables sesuai `.env.example` (minimal `DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_SECRET`, dan `NEXTAUTH_URL`).
4. Deploy!
