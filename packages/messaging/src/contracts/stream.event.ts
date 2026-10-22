import z from "zod";
import { createEventSchema } from "./base.event";

export const STREAM_EVENT_SCHEMA_VERSION = 1;

export const STREAM_EXCHANGE = {
  STREAM_TOPIC: "stream.topic",
};

export const STREAM_QUEUES = {
  STREAM_SERVICE_QUEUE: "STREAM_SERVICE_QUEUE",
};

export const STREAM_EVENT = {
  TRANSCODING_SUCCESSES: "TRANSCODING_SUCCESSES",
};

// transcoding event
const transcodingVideoSchema = z.object({
  mediaAssetId: z.uuidv4(),
});

export const transcodingVideoEvent = createEventSchema(transcodingVideoSchema);

export type TranscodingVideoEvent = z.infer<typeof transcodingVideoEvent>;
