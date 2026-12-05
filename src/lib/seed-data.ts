import { PlaylistDTO, UserProfileDTO } from "@/types/daulist";
import { DEFAULT_THEME } from "@/lib/constants";

export const SEED_USERS: Array<UserProfileDTO & { passwordPlain: string }> = [
  {
    id: "user_daffa",
    email: "daffa@daulist.id",
    username: "Daffa Kurator",
    passwordPlain: "daulist123",
    avatar_url:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
    theme_preference: DEFAULT_THEME,
    vibe_weights: {},
  },
  {
    id: "user_nadhira",
    email: "nadhira@daulist.id",
    username: "Nadhira Senja",
    passwordPlain: "daulist123",
    avatar_url:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
    theme_preference: DEFAULT_THEME,
    vibe_weights: {},
  },
  {
    id: "user_reksa",
    email: "reksa@daulist.id",
    username: "Reksa Malam",
    passwordPlain: "daulist123",
    avatar_url:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    theme_preference: DEFAULT_THEME,
    vibe_weights: {},
  },
];

export const SEED_PLAYLISTS: PlaylistDTO[] = [
  {
    id: "pl_senja_indie",
    user_id: "user_nadhira",
    spotify_url: "https://open.spotify.com/playlist/37i9dQZF1DX0XUsuxWHRQd",
    title: "Senja di Sudirman & Kopi Susu",
    description:
      "Kurasi lagu indie lokal dan folk melankolis untuk menemani perjalanan pulang menembus kemacetan sore Jakarta. Dengerin pas langit mulai jingga.",
    cover_image_url:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=85",
    genre: "Indie",
    vibe_tags: ["Indie Lokal", "Senja", "Galau", "Chill"],
    likes_count: 148,
    created_at: "2026-11-28T10:30:00.000Z",
    author: {
      id: "user_nadhira",
      username: "Nadhira Senja",
      avatar_url:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
    },
    tracks: [
      {
        number: 1,
        title: "Bertaut",
        artist: "Nadin Amizah",
        album: "Selamat Ulang Tahun",
        duration: "05:15",
        coverUrl:
          "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=160&q=80",
      },
      {
        number: 2,
        title: "Evaluasi",
        artist: "Hindia",
        album: "Menari dengan Bayangan",
        duration: "03:14",
        coverUrl:
          "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=160&q=80",
      },
      {
        number: 3,
        title: "Untuk Perempuan Yang Sedang Di Pelukan",
        artist: "Payung Teduh",
        album: "Dunia Batas",
        duration: "05:42",
        coverUrl:
          "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=160&q=80",
      },
      {
        number: 4,
        title: "Resah Jadi Luka",
        artist: "Daun Jatuh",
        album: "Resah Jadi Luka",
        duration: "04:08",
        coverUrl:
          "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=160&q=80",
      },
      {
        number: 5,
        title: "Amin Paling Serius",
        artist: "Sal Priadi, Nadin Amizah",
        album: "Berhati",
        duration: "05:06",
        coverUrl:
          "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=160&q=80",
      },
    ],
  },
  {
    id: "pl_lofi_begadang",
    user_id: "user_reksa",
    spotify_url: "https://open.spotify.com/playlist/37i9dQZF1DWWQRwui0ExPn",
    title: "Begadang Coding & Hujan Deras",
    description:
      "Beat Lo-Fi hip-hop hangat dengan tekstur vinyl crackle dan Rhodes piano lembut. Dirancang khusus buat deep work, nulis skripsi, atau ngoding sampai subuh.",
    cover_image_url:
      "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=800&q=85",
    genre: "Lo-Fi / Chill",
    vibe_tags: ["Fokus Kerja", "Begadang", "Hujan", "Chill"],
    likes_count: 231,
    created_at: "2026-11-30T19:15:00.000Z",
    author: {
      id: "user_reksa",
      username: "Reksa Malam",
      avatar_url:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    },
    tracks: [
      {
        number: 1,
        title: "Snowman",
        artist: "WYS",
        album: "1 Am. Study Session",
        duration: "03:15",
      },
      {
        number: 2,
        title: "Affection",
        artist: "Jinsang",
        album: "Solitude",
        duration: "01:58",
      },
      {
        number: 3,
        title: "Coffee Breath",
        artist: "Nohidea",
        album: "Late Rain",
        duration: "02:34",
      },
      {
        number: 4,
        title: "Midnight Rain",
        artist: "Kupla",
        album: "Kingdom in Blue",
        duration: "02:48",
      },
      {
        number: 5,
        title: "Luv(sic) pt3",
        artist: "Nujabes, Shing02",
        album: "Modal Soul",
        duration: "05:36",
      },
    ],
  },
  {
    id: "pl_rnb_velvet",
    user_id: "user_daffa",
    spotify_url: "https://open.spotify.com/playlist/37i9dQZF1DX4SBWater6",
    title: "Velvet Midnight R&B",
    description:
      "Groove R&B / Neo-Soul penuh bass halus dan vokal falsetto untuk suasana malam yang intim. Cocok diputar sambil berkendara pelan di jalan tol malam.",
    cover_image_url:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=800&q=85",
    genre: "R&B / Soul",
    vibe_tags: ["Late Night", "Chill", "Road Trip"],
    likes_count: 174,
    created_at: "2026-12-01T14:20:00.000Z",
    author: {
      id: "user_daffa",
      username: "Daffa Kurator",
      avatar_url:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
    },
    tracks: [
      {
        number: 1,
        title: "Best Part",
        artist: "Daniel Caesar, H.E.R.",
        album: "Freudian",
        duration: "03:29",
      },
      {
        number: 2,
        title: "Snooze",
        artist: "SZA",
        album: "SOS",
        duration: "03:21",
      },
      {
        number: 3,
        title: "Pink + White",
        artist: "Frank Ocean",
        album: "Blonde",
        duration: "03:04",
      },
      {
        number: 4,
        title: "telepatía",
        artist: "Kali Uchis",
        album: "Sin Miedo",
        duration: "02:40",
      },
      {
        number: 5,
        title: "Show Me How",
        artist: "Men I Trust",
        album: "Oncle Jazz",
        duration: "03:35",
      },
    ],
  },
  {
    id: "pl_pop_jakarta",
    user_id: "user_nadhira",
    spotify_url: "https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M",
    title: "Pop Nusantara & Sing-Along",
    description:
      "Koleksi lagu pop Indonesia dan global paling catchy buat karaoke di mobil bareng teman-teman. Dijamin semua hafal reff-nya!",
    cover_image_url:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=85",
    genre: "Pop",
    vibe_tags: ["Road Trip", "Nostalgia", "Party"],
    likes_count: 192,
    created_at: "2026-12-02T08:00:00.000Z",
    author: {
      id: "user_nadhira",
      username: "Nadhira Senja",
      avatar_url:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
    },
    tracks: [
      {
        number: 1,
        title: "Sial",
        artist: "Mahalini",
        album: "fábula",
        duration: "04:03",
      },
      {
        number: 2,
        title: "Hati-Hati di Jalan",
        artist: "Tulus",
        album: "Manusia",
        duration: "04:02",
      },
      {
        number: 3,
        title: "Komang",
        artist: "Raim Laode",
        album: "Komang",
        duration: "03:42",
      },
      {
        number: 4,
        title: "Cruel Summer",
        artist: "Taylor Swift",
        album: "Lover",
        duration: "02:58",
      },
      {
        number: 5,
        title: "Birds of a Feather",
        artist: "Billie Eilish",
        album: "HIT ME HARD AND SOFT",
        duration: "03:30",
      },
    ],
  },
  {
    id: "pl_jazz_kopi",
    user_id: "user_daffa",
    spotify_url: "https://open.spotify.com/playlist/37i9dQZF1DXbITWG1ZJKYt",
    title: "Kopi Pagi & Bossa Jazz",
    description:
      "Sentuhan saksofon hangat, petikan gitar bossa nova, dan trio jazz klasik untuk mengawali pagi dengan tenang sebelum meeting pertama.",
    cover_image_url:
      "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=800&q=85",
    genre: "Jazz",
    vibe_tags: ["Kopi Pagi", "Fokus Kerja", "Chill"],
    likes_count: 118,
    created_at: "2026-11-26T06:45:00.000Z",
    author: {
      id: "user_daffa",
      username: "Daffa Kurator",
      avatar_url:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
    },
    tracks: [
      {
        number: 1,
        title: "The Girl From Ipanema",
        artist: "Stan Getz, João Gilberto",
        album: "Getz / Gilberto",
        duration: "05:24",
      },
      {
        number: 2,
        title: "From The Start",
        artist: "Laufey",
        album: "Bewitched",
        duration: "02:49",
      },
      {
        number: 3,
        title: "Autumn Leaves",
        artist: "Chet Baker",
        album: "Chet",
        duration: "05:57",
      },
      {
        number: 4,
        title: "Blue in Green",
        artist: "Miles Davis",
        album: "Kind of Blue",
        duration: "05:27",
      },
    ],
  },
  {
    id: "pl_rock_alt",
    user_id: "user_reksa",
    spotify_url: "https://open.spotify.com/playlist/37i9dQZF1DX9GRpeH4CL0S",
    title: "Distorsi Alternatif & Energi",
    description:
      "Riff gitar tajam, drum bertenaga, dan anthem rock alternatif 2000-an hingga modern. Penambah adrenalin saat deadline atau olahraga malam.",
    cover_image_url:
      "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=800&q=85",
    genre: "Rock / Alternative",
    vibe_tags: ["Workout", "Nostalgia", "Road Trip"],
    likes_count: 136,
    created_at: "2026-11-27T21:10:00.000Z",
    author: {
      id: "user_reksa",
      username: "Reksa Malam",
      avatar_url:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    },
    tracks: [
      {
        number: 1,
        title: "505",
        artist: "Arctic Monkeys",
        album: "Favourite Worst Nightmare",
        duration: "04:13",
      },
      {
        number: 2,
        title: "Separuh Aku",
        artist: "NOAH",
        album: "Seperti Seharusnya",
        duration: "04:28",
      },
      {
        number: 3,
        title: "Everlong",
        artist: "Foo Fighters",
        album: "The Colour and the Shape",
        duration: "04:10",
      },
      {
        number: 4,
        title: "Dan...",
        artist: "Sheila On 7",
        album: "Sheila On 7",
        duration: "04:46",
      },
    ],
  },
  {
    id: "pl_jpop_city",
    user_id: "user_nadhira",
    spotify_url: "https://open.spotify.com/playlist/37i9dQZF1DXdbXrPNafg9d",
    title: "Tokyo Neon City Pop 1984",
    description:
      "Synth berkilau, bassline funky, dan nostalgia metropolitan Tokyo era 80-an yang segar kembali untuk menemani malam produktif atau jalan santai.",
    cover_image_url:
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=85",
    genre: "J-Pop",
    vibe_tags: ["City Pop", "Late Night", "Nostalgia"],
    likes_count: 205,
    created_at: "2026-12-03T11:15:00.000Z",
    author: {
      id: "user_nadhira",
      username: "Nadhira Senja",
      avatar_url:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
    },
    tracks: [
      {
        number: 1,
        title: "Plastic Love",
        artist: "Mariya Takeuchi",
        album: "Variety",
        duration: "04:53",
      },
      {
        number: 2,
        title: "Stay With Me",
        artist: "Miki Matsubara",
        album: "Pocket Park",
        duration: "05:12",
      },
      {
        number: 3,
        title: "Night Dancer",
        artist: "imase",
        album: "BONSAI",
        duration: "03:30",
      },
      {
        number: 4,
        title: "Idol",
        artist: "YOASOBI",
        album: "THE BOOK 3",
        duration: "03:33",
      },
    ],
  },
  {
    id: "pl_edm_horizon",
    user_id: "user_reksa",
    spotify_url: "https://open.spotify.com/playlist/37i9dQZF1DX4dyzvuaRJ0n",
    title: "Electronic Horizon & Sunset House",
    description:
      "Melodic house, future bass, dan progressive synth untuk menjaga semangat tetap tinggi saat lari sore atau weekend gathering.",
    cover_image_url:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=85",
    genre: "EDM",
    vibe_tags: ["Workout", "Party", "Senja"],
    likes_count: 164,
    created_at: "2026-11-29T16:40:00.000Z",
    author: {
      id: "user_reksa",
      username: "Reksa Malam",
      avatar_url:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    },
    tracks: [
      {
        number: 1,
        title: "Something About Us",
        artist: "Daft Punk",
        album: "Discovery",
        duration: "03:52",
      },
      {
        number: 2,
        title: "A Moment Apart",
        artist: "ODESZA",
        album: "A Moment Apart",
        duration: "03:54",
      },
      {
        number: 3,
        title: "Shelter",
        artist: "Porter Robinson, Madeon",
        album: "Shelter Complete Edition",
        duration: "03:39",
      },
      {
        number: 4,
        title: "Innerbloom",
        artist: "RÜFÜS DU SOL",
        album: "Bloom",
        duration: "09:38",
      },
    ],
  },
  {
    id: "pl_acoustic_hujan",
    user_id: "user_daffa",
    spotify_url: "https://open.spotify.com/playlist/37i9dQZF1DX4E3UdUs7fUx",
    title: "Akustik Kamar & Rintik Hujan",
    description:
      "Petikan gitar akustik polos dan vokal jujur tanpa banyak produksi. Pelipur hati ketika hujan turun di luar jendela kamar.",
    cover_image_url:
      "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=800&q=85",
    genre: "Acoustic",
    vibe_tags: ["Akustik Santai", "Hujan", "Galau", "Melankolis"],
    likes_count: 141,
    created_at: "2026-12-04T09:10:00.000Z",
    author: {
      id: "user_daffa",
      username: "Daffa Kurator",
      avatar_url:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
    },
    tracks: [
      {
        number: 1,
        title: "Zona Nyaman",
        artist: "Fourtwnty",
        album: "Lelaku",
        duration: "04:19",
      },
      {
        number: 2,
        title: "Secukupnya",
        artist: "Hindia",
        album: "Menari dengan Bayangan",
        duration: "03:25",
      },
      {
        number: 3,
        title: "Slow Dancing in a Burning Room (Acoustic)",
        artist: "John Mayer",
        album: "The Village Sessions",
        duration: "03:52",
      },
      {
        number: 4,
        title: "Monokrom",
        artist: "Tulus",
        album: "Monokrom",
        duration: "03:34",
      },
    ],
  },
  {
    id: "pl_koplo_pantura",
    user_id: "user_reksa",
    spotify_url: "https://open.spotify.com/playlist/37i9dQZF1DX4o1oenSJRJd",
    title: "Ambyar Koplo & Joget Santai",
    description:
      "Dari galau mendalam sampai goyang bareng kawan se-tongkrongan. Lagu koplo pilihan dengan kendang renyah dan lirik yang mengena.",
    cover_image_url:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=85",
    genre: "Dangdut / Koplo",
    vibe_tags: ["Party", "Galau", "Road Trip"],
    likes_count: 187,
    created_at: "2026-12-04T15:30:00.000Z",
    author: {
      id: "user_reksa",
      username: "Reksa Malam",
      avatar_url:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    },
    tracks: [
      {
        number: 1,
        title: "Rungkad",
        artist: "Happy Asmara",
        album: "Rungkad",
        duration: "04:32",
      },
      {
        number: 2,
        title: "Kartonyono Medot Janji",
        artist: "Denny Caknan",
        album: "Kartonyono Medot Janji",
        duration: "04:49",
      },
      {
        number: 3,
        title: "Pamer Bojo",
        artist: "Didi Kempot",
        album: "The Godfather of Broken Heart",
        duration: "04:18",
      },
      {
        number: 4,
        title: "Nemen",
        artist: "NDX A.K.A.",
        album: "Nemen",
        duration: "04:55",
      },
    ],
  },
  {
    id: "pl_hiphop_flow",
    user_id: "user_daffa",
    spotify_url: "https://open.spotify.com/playlist/37i9dQZF1DX0XUsuxWHRQd",
    title: "808 Flow & Late Night Bars",
    description:
      "Beat hip-hop modern dan lirik tajam dari musisi Asia hingga West Coast. Pas banget untuk memacu percaya diri sepanjang hari.",
    cover_image_url:
      "https://images.unsplash.com/photo-1571609860754-019e93b8b295?auto=format&fit=crop&w=800&q=85",
    genre: "Hip-Hop",
    vibe_tags: ["Workout", "Late Night", "Road Trip"],
    likes_count: 129,
    created_at: "2026-12-03T20:00:00.000Z",
    author: {
      id: "user_daffa",
      username: "Daffa Kurator",
      avatar_url:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
    },
    tracks: [
      {
        number: 1,
        title: "Dat $tick",
        artist: "Rich Brian",
        album: "Amen",
        duration: "02:06",
      },
      {
        number: 2,
        title: "luther",
        artist: "Kendrick Lamar, SZA",
        album: "GNX",
        duration: "02:57",
      },
      {
        number: 3,
        title: "EARFQUAKE",
        artist: "Tyler, The Creator",
        album: "IGOR",
        duration: "03:10",
      },
      {
        number: 4,
        title: "Nights",
        artist: "Frank Ocean",
        album: "Blonde",
        duration: "05:07",
      },
    ],
  },
  {
    id: "pl_kpop_dream",
    user_id: "user_nadhira",
    spotify_url: "https://open.spotify.com/playlist/37i9dQZF1DX9tPFwDMOaN1",
    title: "Seoul Pastel & K-Pop Groove",
    description:
      "Lagu-lagu K-Pop bernuansa retro synth, R&B lembut, dan dance-pop ceria yang bikin mood langsung naik sejak pagi hari.",
    cover_image_url:
      "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=85",
    genre: "K-Pop",
    vibe_tags: ["Kopi Pagi", "Chill", "Party"],
    likes_count: 215,
    created_at: "2026-12-05T07:00:00.000Z",
    author: {
      id: "user_nadhira",
      username: "Nadhira Senja",
      avatar_url:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
    },
    tracks: [
      {
        number: 1,
        title: "Ditto",
        artist: "NewJeans",
        album: "OMG",
        duration: "03:05",
      },
      {
        number: 2,
        title: "Supernova",
        artist: "aespa",
        album: "Armageddon",
        duration: "02:58",
      },
      {
        number: 3,
        title: "Magnetic",
        artist: "ILLIT",
        album: "SUPER REAL ME",
        duration: "02:40",
      },
      {
        number: 4,
        title: "LOVE DIVE",
        artist: "IVE",
        album: "LOVE DIVE",
        duration: "02:57",
      },
    ],
  },
];
