import { AnimeWatchDetail } from '../types/watch.types';

export const REAL_VIDEO_ASSET_ID = 'e6d5aa83-53c7-4290-b327-d7aa676a9696';

export const MOCK_WATCH_ANIME: Record<string, AnimeWatchDetail> = {
  'my-dress-up-darling-s2': {
    id: 'a1',
    slug: 'my-dress-up-darling-s2',
    title: 'My Dress-Up Darling Season 2',
    originalTitle: 'Sono Bisque Doll wa Koi wo Suru 2nd Season',
    posterUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=500&auto=format&fit=crop&q=80',
    bannerUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1600&auto=format&fit=crop&q=80',
    synopsis:
      'Wakana Gojo là một học sinh trung học nhút nhát với niềm đam mê chế tác búp bê Hina truyền thống. Trong khi đó, Marin Kitagawa là một cô gái nổi tiếng, hòa đồng và tràn đầy năng lượng, có niềm đam mê mãnh liệt với cosplay. Mùa 2 tiếp tục cuộc hành trình sáng tạo và những cảm xúc tình cảm ngọt ngào ngày càng sâu sắc giữa hai người.',
    genres: ['Romance', 'Comedy', 'Slice of Life', 'Cosplay'],
    rating: 8.8,
    voteCount: 42100,
    views: 1240500,
    season: 'Mùa Xuân',
    year: 2026,
    status: 'Đang phát sóng',
    currentEpisode: 1,
    totalEpisodes: 12,
    episodes: [
      {
        episodeNumber: 1,
        title: 'Tập 1: Bộ trang phục cosplay mới bắt đầu!',
        duration: '24:15',
        thumbnail: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
        mediaAssetId: REAL_VIDEO_ASSET_ID,
      },
      {
        episodeNumber: 2,
        title: 'Tập 2: Buổi chụp hình ngập tràn nụ cười',
        duration: '23:50',
        thumbnail: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
        mediaAssetId: REAL_VIDEO_ASSET_ID,
      },
      {
        episodeNumber: 3,
        title: 'Tập 3: Búp bê Hina và sự ngượng ngùng',
        duration: '24:00',
        thumbnail: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
        mediaAssetId: REAL_VIDEO_ASSET_ID,
      },
      {
        episodeNumber: 4,
        title: 'Tập 4: Cơn mưa rào bất chợt mùa hạ',
        duration: '23:45',
        thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
        mediaAssetId: REAL_VIDEO_ASSET_ID,
      },
      {
        episodeNumber: 5,
        title: 'Tập 5: Lễ hội pháo hoa rực rỡ',
        duration: '24:30',
        thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
        mediaAssetId: REAL_VIDEO_ASSET_ID,
      },
      {
        episodeNumber: 6,
        title: 'Tập 6: Trái tim rung động khó kìm nén',
        duration: '24:10',
        thumbnail: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=600&auto=format&fit=crop&q=80',
        mediaAssetId: REAL_VIDEO_ASSET_ID,
      },
    ],
  },
};
