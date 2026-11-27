export interface CreateWatchHistoryInput {
  episodeId: string;
  processSeconds: number;
  durationSeconds: number;
  lastWatchAt: Date;
}
