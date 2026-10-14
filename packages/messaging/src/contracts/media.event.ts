import z from "zod";
import { createEventSchema } from "./base.event";

export const MEDIA_EVENT_SCHEMA_VERSION = 1;

export const MEDIA_EXCHANGE = {
  MEDIA_TOPIC: "media.topic",
};

export const MEDIA_QUEUES = {
  MEDIA_SERVICE_QUEUE: "MEDIA_SERVICE_QUEUE",
};

export const MEDIA_EVENT = {
  UPLOADED: "object.uploaded",
};

// uploaded event
const uploadedMediaSchema = z.object({
  objectKey: z.string(),
});

export const uploadedMediaEvent = createEventSchema(uploadedMediaSchema);

export type UploadedMediaEvent = z.infer<typeof uploadedMediaEvent>;
