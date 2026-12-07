export interface BaseEpisode {
  id: string;
  animeId: string;
  title: string | null;
  duration: number;
  episodeNumber: number;
  thumbnail: string | null;
  updateAt: Date | null;
}
