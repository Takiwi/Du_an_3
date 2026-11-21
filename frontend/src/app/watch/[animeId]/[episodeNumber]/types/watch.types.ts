export interface SignedParams {
  policy: string;
  signature: string;
  keyPairId: string;
}

export interface StreamPlayResponse {
  manifestUrl: string;
  signedParams: SignedParams;
  expiresAt: number;
}

export interface EpisodeInfo {
  episodeNumber: number;
  title: string;
  duration: string;
  thumbnail: string;
  mediaAssetId: string;
  isFiller?: boolean;
}

export interface AnimeWatchDetail {
  id: string;
  slug: string;
  title: string;
  originalTitle: string;
  posterUrl: string;
  bannerUrl: string;
  synopsis: string;
  genres: string[];
  rating: number;
  voteCount: number;
  views: number;
  season: string;
  year: number;
  status: string;
  currentEpisode: number;
  totalEpisodes: number;
  episodes: EpisodeInfo[];
}

export interface QualityLevel {
  id: number;
  label: string;
  width: number;
  height: number;
  bitrate: number;
}
