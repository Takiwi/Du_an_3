import z from 'zod';

export const EpisodeSnapshotCache = z.object({
  id: z.string(),
  title: z.string().nullable(),
  thumbnail: z.string().nullable(),
  updateAt: z.coerce.date().nullable(),
  episodeNumber: z.number(),
  duration: z.number(),
});

export type EpisodeSnapshotType = z.infer<typeof EpisodeSnapshotCache>;
