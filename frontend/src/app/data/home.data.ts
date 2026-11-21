export interface AnimeItem {
  id: string;
  title: string;
  image: string;
  episode: string;
  sub: string;
  rating: string;
  year: string;
}

export interface RankAnimeItem {
  rank: number;
  title: string;
  image: string;
  rating: string;
  views: string;
  categories: string[];
}

export interface CommentData {
  id: string;
  authorName: string;
  createdAt: string;
  content: string;
  likesCount: number;
  repliesCount?: number;
  replies?: Array<{
    id: string;
    authorName: string;
    createdAt: string;
    content: string;
    likesCount: number;
  }>;
}

// 6 items for horizontal carousel
export const mockCarouselList: AnimeItem[] = [
  {
    id: "c-1",
    title: "My Dress-Up Darling (Sono Bisque Doll wa Koi wo Suru)",
    image: "/Marin_Kitagawa.jpg",
    episode: "Tập 12",
    sub: "Vietsub",
    rating: "8.8",
    year: "2026",
  },
  {
    id: "c-2",
    title: "Chainsaw Man: Reze Arc Movie",
    image: "/banner.jpg",
    episode: "Movie",
    sub: "Vietsub",
    rating: "9.1",
    year: "2026",
  },
  {
    id: "c-3",
    title: "Frieren: Beyond Journey's End Season 2",
    image: "/wallpaperflare.com_wallpaper 11.jpg",
    episode: "Tập 28",
    sub: "Vietsub",
    rating: "9.4",
    year: "2026",
  },
  {
    id: "c-4",
    title: "Oshi no Ko Season 3",
    image: "/Marin_Kitagawa.jpg",
    episode: "Tập 08",
    sub: "Vietsub",
    rating: "8.7",
    year: "2026",
  },
  {
    id: "c-5",
    title: "Jujutsu Kaisen: Culling Game",
    image: "/banner.jpg",
    episode: "Tập 05",
    sub: "Vietsub",
    rating: "8.9",
    year: "2026",
  },
  {
    id: "c-6",
    title: "Bleach: Thousand-Year Blood War Part 3",
    image: "/wallpaperflare.com_wallpaper 11.jpg",
    episode: "Tập 13",
    sub: "Vietsub",
    rating: "9.0",
    year: "2026",
  },
];

// Dữ liệu "Tiếp tục xem" dành riêng cho người dùng đã đăng nhập
export interface ContinueWatchingItem {
  id: string;
  animeId: string;
  animeTitle: string;
  episodeNumber: number;
  episodeTitle: string;
  thumbnail: string;
  progressPercent: number;
  progressText: string;
}

export const mockContinueWatchingList: ContinueWatchingItem[] = [
  {
    id: "cw-1",
    animeId: "my-dress-up-darling-s2",
    animeTitle: "My Dress-Up Darling Season 2",
    episodeNumber: 4,
    episodeTitle: "Tập 4: Buổi chụp hình đầu tiên",
    thumbnail: "/Marin_Kitagawa.jpg",
    progressPercent: 68,
    progressText: "16:20 / 24:00",
  },
  {
    id: "cw-2",
    animeId: "chainsaw-man-reze-arc",
    animeTitle: "Chainsaw Man: Reze Arc",
    episodeNumber: 1,
    episodeTitle: "Movie: Bom hoa hồng nở rộ",
    thumbnail: "/banner.jpg",
    progressPercent: 42,
    progressText: "45:10 / 108:00",
  },
  {
    id: "cw-3",
    animeId: "frieren-s2",
    animeTitle: "Frieren: Beyond Journey's End S2",
    episodeNumber: 28,
    episodeTitle: "Tập 28: Lời chào tạm biệt",
    thumbnail: "/wallpaperflare.com_wallpaper 11.jpg",
    progressPercent: 85,
    progressText: "21:05 / 24:30",
  },
];

// Thông báo người dùng
export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
}

export const mockNotifications: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Tập mới đã phát sóng!",
    message: "Frieren: Beyond Journey's End Season 2 vừa ra mắt Tập 29 Vietsub.",
    time: "15 phút trước",
    unread: true,
  },
  {
    id: "notif-2",
    title: "Phim yêu thích có cập nhật",
    message: "Chainsaw Man: Reze Arc đã có bản lồng tiếng tiếng Việt.",
    time: "2 giờ trước",
    unread: true,
  },
  {
    id: "notif-3",
    title: "Thông báo hệ thống",
    message: "Hệ thống máy chủ streaming HLS vừa được nâng cấp CDN tốc độ cao.",
    time: "Hôm qua",
    unread: false,
  },
];

// 12 items for 4x3 Layout (4 columns x 3 rows, S3 Poster thumbnail: 300x450 specs)
export const mockAnime4x3List: AnimeItem[] = [
  {
    id: "grid-1",
    title: "My Dress-Up Darling Season 2",
    image: "/Marin_Kitagawa.jpg",
    episode: "Tập 12",
    sub: "Vietsub",
    rating: "8.8",
    year: "2026",
  },
  {
    id: "grid-2",
    title: "Chainsaw Man: Reze Arc",
    image: "/banner.jpg",
    episode: "Movie",
    sub: "Vietsub",
    rating: "9.1",
    year: "2026",
  },
  {
    id: "grid-3",
    title: "Frieren: Beyond Journey's End S2",
    image: "/wallpaperflare.com_wallpaper 11.jpg",
    episode: "Tập 28",
    sub: "Vietsub",
    rating: "9.4",
    year: "2026",
  },
  {
    id: "grid-4",
    title: "Oshi no Ko Season 3",
    image: "/Marin_Kitagawa.jpg",
    episode: "Tập 08",
    sub: "Vietsub",
    rating: "8.7",
    year: "2026",
  },
  {
    id: "grid-5",
    title: "Jujutsu Kaisen: Culling Game",
    image: "/banner.jpg",
    episode: "Tập 05",
    sub: "Vietsub",
    rating: "8.9",
    year: "2026",
  },
  {
    id: "grid-6",
    title: "Bleach: Thousand-Year Blood War",
    image: "/wallpaperflare.com_wallpaper 11.jpg",
    episode: "Tập 13",
    sub: "Vietsub",
    rating: "9.0",
    year: "2026",
  },
  {
    id: "grid-7",
    title: "Demon Slayer: Infinity Castle Arc",
    image: "/banner.jpg",
    episode: "Movie 1",
    sub: "Vietsub",
    rating: "9.3",
    year: "2026",
  },
  {
    id: "grid-8",
    title: "Solo Leveling: Arise Season 2",
    image: "/wallpaperflare.com_wallpaper 11.jpg",
    episode: "Tập 12",
    sub: "Vietsub",
    rating: "8.9",
    year: "2026",
  },
  {
    id: "grid-9",
    title: "Bocchi the Rock! Re:Re: Movie",
    image: "/Marin_Kitagawa.jpg",
    episode: "Movie",
    sub: "Vietsub",
    rating: "8.6",
    year: "2026",
  },
  {
    id: "grid-10",
    title: "Attack on Titan: The Last Attack",
    image: "/banner.jpg",
    episode: "Movie",
    sub: "Vietsub",
    rating: "9.5",
    year: "2026",
  },
  {
    id: "grid-11",
    title: "Spy x Family Season 3",
    image: "/wallpaperflare.com_wallpaper 11.jpg",
    episode: "Tập 04",
    sub: "Vietsub",
    rating: "8.8",
    year: "2026",
  },
  {
    id: "grid-12",
    title: "Re:Zero Season 3 Part 2",
    image: "/Marin_Kitagawa.jpg",
    episode: "Tập 16",
    sub: "Vietsub",
    rating: "9.0",
    year: "2026",
  },
];

// Mock Top Rankings
export const mockRanks: RankAnimeItem[] = [
  {
    rank: 1,
    title: "Frieren: Beyond Journey's End",
    image: "/wallpaperflare.com_wallpaper 11.jpg",
    rating: "9.4",
    views: "1.2M",
    categories: ["Phiêu lưu"],
  },
  {
    rank: 2,
    title: "Chainsaw Man: Reze Arc",
    image: "/banner.jpg",
    rating: "9.1",
    views: "980K",
    categories: ["Hành động"],
  },
  {
    rank: 3,
    title: "My Dress-Up Darling Season 2",
    image: "/Marin_Kitagawa.jpg",
    rating: "8.9",
    views: "850K",
    categories: ["Lãng mạn"],
  },
  {
    rank: 4,
    title: "Jujutsu Kaisen: Culling Game",
    image: "/banner.jpg",
    rating: "8.8",
    views: "720K",
    categories: ["Siêu nhiên"],
  },
  {
    rank: 5,
    title: "Oshi no Ko Season 3",
    image: "/Marin_Kitagawa.jpg",
    rating: "8.7",
    views: "610K",
    categories: ["Drama"],
  },
];

// Initial mock comments
export const mockComments: CommentData[] = [
  {
    id: "c1",
    authorName: "Gojou_Wakana",
    createdAt: "1 giờ trước",
    content: "Tập này animation và đổ bóng visual của CloverWorks đỉnh thật sự, biểu cảm của Marin nhìn tự nhiên và cuốn hút ghê gớm!",
    likesCount: 24,
    repliesCount: 2,
    replies: [
      {
        id: "r1-1",
        authorName: "Marin_Kitagawa",
        createdAt: "45 phút trước",
        content: "Cảm ơn Gojou-kun nha! Tập sau đồ cosplay Shizuku-tan còn bất ngờ hơn nữa đó hihi~ ✨",
        likesCount: 19,
      },
      {
        id: "r1-2",
        authorName: "Studio_CloverWorks",
        createdAt: "20 phút trước",
        content: "Cảm ơn bạn đã luôn ủng hộ! Ekip đã đầu tư rất nhiều vào từng khung hình vẽ tay của tập này.",
        likesCount: 35,
      },
    ],
  },
  {
    id: "c2",
    authorName: "AnimeLover99",
    createdAt: "3 giờ trước",
    content: "Bài nhạc opening mùa này nghe bắt tai quá, replay nãy giờ chục lần rồi anh em ạ.",
    likesCount: 12,
    repliesCount: 1,
    replies: [
      {
        id: "r2-1",
        authorName: "SoundtrackHunter",
        createdAt: "1 giờ trước",
        content: "Bài này là 'Sun Days' do nhóm Spira Spica thể hiện á bạn, đã có trên Spotify rồi nhé!",
        likesCount: 8,
      },
    ],
  },
  {
    id: "c3",
    authorName: "Kitagawa_Fanclub",
    createdAt: "5 giờ trước",
    content: "Mong đợi mòn mỏi cuối cùng cũng được xem tiếp, hóng tập sau ghê.",
    likesCount: 45,
    repliesCount: 0,
  },
];
