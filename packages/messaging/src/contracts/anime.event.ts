import z from "zod";
import { createEventSchema } from "./base.event";

export const ANIME_CREATED_EVENT_VERSION = 1;

export const ANIME_EXCHANGE = {
  ANIME_TOPIC: "anime.topic",
};

export const ANIME_QUEUES = {
  ANIME_SERVICE_QUEUE: "ANIME_SERVICE_QUEUE",
};

export const ANIME_EVENT = {
  CREATED: "anime.created",
  UPDATED: "anime.updated",
  DELETED: "anime.deleted",
};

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
});

// created anime
export const createdAnimeEvent = createEventSchema(createdAnimeSchema);
export type CreatedAnimeEvent = z.infer<typeof createdAnimeEvent>;

// updated anime
export const updatedAnimeEvent = createEventSchema(
  createdAnimeSchema.partial().required({ id: true }),
);
export type UpdatedAnimeEvent = z.infer<typeof updatedAnimeEvent>;

// deleted anime
export const deletedAnimeEvent = createEventSchema(
  createdAnimeSchema.pick({ id: true }),
);
export type DeletedAnimeEvent = z.infer<typeof deletedAnimeEvent>;
