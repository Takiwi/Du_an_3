export interface BaseEpisode {
  id: string;
  title: string | null;
  episodeNumber: number;
  thumbnail: string | null;
  updateAt: Date | null;
}
