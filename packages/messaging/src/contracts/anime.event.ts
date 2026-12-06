import z from "zod";
import { createEventSchema } from "./base.event";

export const ANIME_SERVICE_EVENT_VERSION = 1;

export const ANIME_SERVICE_EXCHANGE = {
  ANIME_TOPIC: "anime.topic",
  ANIME_FANOUT: "anime.fanout",
};

export const ANIME_SERVICE_QUEUES = {
  ANIME_QUEUE: "ANIME_QUEUE",
};

export const ANIME_SERVICE_EVENT = {
  ANIME_CREATED: "anime.created",
  ANIME_UPDATED: "anime.updated",
  ANIME_DELETED: "anime.deleted",
  EPISODE_DELETE: "episode.delete",
};

// anime
export const createdAnimeSchema = z.object({
  id: z.uuidv4(),
  title: z.string(),
  authors: z.array(z.string()),
  studios: z.array(z.string()),
  season: z.enum(["Spring", "Summer", "Fall", "Winter"]),
  categories: z.array(z.string()),
  status: z.enum(["COMING_SOON", "CURRENT_SHOWING", "COMPLETED"]),
  type: z.enum(["TV_SHOW", "MOVIE", "OVE", "SPECIAL"]),
  views: z.number(),
  rating: z.number(),
  description: z.string(),
  releaseDate: z.coerce.date().nullable(),
  poster: z.string().nullable(),
  banner: z.string().nullable(),
});

// 1. created anime
export const createdAnimeEvent = createEventSchema(
  createdAnimeSchema.omit({ banner: true, description: true }),
);
export type CreatedAnimeEvent = z.infer<typeof createdAnimeEvent>;

// 2. updated anime
export const updatedAnimeEvent = createEventSchema(
  createdAnimeSchema.partial().required({ id: true }),
);
export type UpdatedAnimeEvent = z.infer<typeof updatedAnimeEvent>;

// 3. deleted anime
export const deletedAnimeEvent = createEventSchema(
  createdAnimeSchema.pick({ id: true, poster: true, banner: true }),
);
export type DeletedAnimeEvent = z.infer<typeof deletedAnimeEvent>;

// episode
export const deletedEpisodeSchema = z.object({
  episodeId: z.uuidv4(),
  mediaVideoId: z.uuidv4().nullable(),
});

// 1. deleted episode
export const deletedEpisodeEvent = createEventSchema(deletedEpisodeSchema);
export type DeletedEpisodeEvent = z.infer<typeof deletedEpisodeEvent>;
