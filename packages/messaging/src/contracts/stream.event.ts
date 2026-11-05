import z from "zod";
import { createEventSchema } from "./base.event";

export const STREAM_EVENT_SCHEMA_VERSION = 1;

export const STREAM_EXCHANGE = {
  STREAM_TOPIC: "stream.topic",
  STREAM_FANOUT: "stream.fanout",
};

export const STREAM_QUEUES = {
  STREAM_SERVICE_QUEUE: "STREAM_SERVICE_QUEUE",
};

export const STREAM_EVENT = {
  TRANSCODING_SUCCESSES: "stream.transcoding_successes",
};

const videoMetadataPayload = z.object({
  mimeType: z.string(),
  formatName: z.string(),
  durationSeconds: z.number(),
  width: z.number(),
  height: z.number(),
  codecName: z.string().optional(),
});

// transcoding event
const transcodingVideoSchema = z.object({
  mediaAssetId: z.uuidv4(),
  metadata: videoMetadataPayload,
});

export const transcodingVideoEvent = createEventSchema(transcodingVideoSchema);

export type TranscodingVideoEvent = z.infer<typeof transcodingVideoEvent>;
export type VideoMetadataPayload = z.infer<typeof videoMetadataPayload>;
