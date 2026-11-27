export interface BaseWatchHistory {
  id?: string;
  userId: string;
  episodeId: string;
  processSeconds: number;
  durationSeconds: number;
  lastWatchAt: Date;
}

export interface PureWatchHistory extends BaseWatchHistory {
  id: string;
  completed: boolean;
}
