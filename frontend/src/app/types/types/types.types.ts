import { AnimeDetailDto } from '@/contracts/anime.contract';

export type AnimeFormatType = 'ALL' | 'TV' | 'MOVIE' | 'OVA' | 'SPECIAL';

export interface FormatMeta {
  type: AnimeFormatType;
  label: string;
  subLabel: string;
  icon: string;
}

export const FORMATS_METADATA: FormatMeta[] = [
  { type: 'ALL', label: 'Tất cả định dạng', subLabel: 'Toàn bộ thư viện', icon: '🎞️' },
  { type: 'TV', label: 'TV Series', subLabel: 'Anime truyền hình dài tập', icon: '📺' },
  { type: 'MOVIE', label: 'Movie', subLabel: 'Phim điện ảnh chiếu rạp', icon: '🎬' },
  { type: 'OVA', label: 'OVA', subLabel: 'Tập phim ngoại truyện riêng', icon: '💿' },
  { type: 'SPECIAL', label: 'Special', subLabel: 'Tập đặc biệt, ngoại truyện', icon: '⭐' },
];
