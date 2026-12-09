import z from 'zod';

export interface WatchHistoryInput {
  episodeId: string;
  progressSeconds: number;
  lastWatchAt: Date;
}

export const WatchHistoryCache = z.object({
  userId: z.uuidv4(),
  episodeId: z.uuidv4(),
  progressSeconds: z.number(),
  lastWatchAt: z.coerce.date().nullable(),
  verified: z.boolean(),
});

export type WatchHistoryType = z.infer<typeof WatchHistoryCache>;

export interface HandleInput {
  watchHistories: WatchHistoryType[];
  episodeIds: string[];
}

export interface GetWatchHistoryInput {
  userId: string;
  page?: number;
  limit?: number;
}
export interface WatchedStatOutput {
  watched: number;
  timeWatched: number;
}
