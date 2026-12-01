export interface BaseWatchHistory {
  userId: string;
  episodeId: string;
  progressSeconds: number;
  durationSeconds: number;
  lastWatchAt: Date | null;
}

export type PureWatchHistory = Omit<BaseWatchHistory, 'durationSeconds'> & {
  completed: boolean;
};
