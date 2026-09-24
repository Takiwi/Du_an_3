import z from "zod";
import { baseEventSchema } from "../base/base.event";

export const ANIME_CREATED_EVENT_VERSION = 1;

export const animeDataSchema = z.object({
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

export const CreatedAnimeEventSchema = (eventId: string, eventName: string) => {
  return baseEventSchema(
    eventId,
    ANIME_CREATED_EVENT_VERSION,
    eventName,
    animeDataSchema,
  );
};

export type CreatedAnimeEvent = z.infer<
  ReturnType<typeof CreatedAnimeEventSchema>
>;

export const UpdatedAnimeEventSchema = (eventId: string, eventName: string) => {
  return baseEventSchema(
    eventId,
    ANIME_CREATED_EVENT_VERSION,
    eventName,
    animeDataSchema.partial().required({ id: true }),
  );
};

export type UpdatedAnimeEvent = z.infer<
  ReturnType<typeof UpdatedAnimeEventSchema>
>;

export const DeletedAnimeEventSchema = (eventId: string, eventName: string) => {
  return baseEventSchema(
    eventId,
    ANIME_CREATED_EVENT_VERSION,
    eventName,
    animeDataSchema.pick({ id: true }),
  );
};

export type DeletedAnimeEvent = z.infer<
  ReturnType<typeof DeletedAnimeEventSchema>
>;
