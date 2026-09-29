import z from "zod";

const baseEventSchema = z.object({
  eventId: z.string(),
  version: z.number(),
  event: z.string(),
  source: z.string(),
  occurredAt: z.string(),
});

export const createEventSchema = <T extends z.ZodRawShape>(
  baseSchema: z.ZodObject<T>,
) => {
  return baseEventSchema.extend({
    data: baseSchema,
  });
};
