export interface BaseEpisode {
  id: string;
  title: string | null;
  duration: number;
  episodeNumber: number;
  thumbnail: string | null;
  updateAt: Date | null;
}
