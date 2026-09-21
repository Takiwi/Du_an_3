import z from "zod";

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
  releaseDate: z.coerce.date().nullable(),
  isPublished: z.boolean(),
});

export const createdAnimeEventSchema = (version: number) => {
  return z.object({
    event: z.literal("anime.created"),
    version: z.literal(version),
    data: animeDataSchema,
  });
};

export type CreatedAnimeEvent = z.infer<
  ReturnType<typeof createdAnimeEventSchema>
>;
