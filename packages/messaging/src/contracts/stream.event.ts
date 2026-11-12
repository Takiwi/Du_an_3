import z from "zod";
import { createEventSchema } from "./base.event";

export const STREAM_SERVICE_EVENT_VERSION = 1;

export const STREAM_SERVICE_EXCHANGE = {
  STREAM_TOPIC: "stream.topic",
  STREAM_FANOUT: "stream.fanout",
};

export const STREAM_SERVICE_QUEUES = {
  STREAM_QUEUE: "STREAM_QUEUE",
};

export const STREAM_SERVICE_EVENT = {
  STREAM_TRANSCODING_SUCCESSES: "stream.transcoding_successes",
};

const videoMetadataPayload = z.object({
  mimeType: z.string(),
  formatName: z.string(),
  durationSeconds: z.coerce.bigint(),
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
