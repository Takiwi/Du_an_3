import z from "zod";

export const baseEventSchema = <
  TEvent extends string,
  TDataSchema extends z.ZodObject,
>(
  eventId: string,
  version: number,
  eventName: TEvent,
  dataSchema: TDataSchema,
) => {
  return z.object({
    eventId: z.literal(eventId),
    version: z.literal(version),
    event: z.literal(eventName),
    data: dataSchema,
  });
};
