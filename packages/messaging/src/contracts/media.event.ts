import z from "zod";
import { createEventSchema } from "./base.event";

export const MEDIA_SERVICE_EVENT_VERSION = 1;

export const MEDIA_SERVICE_EXCHANGE = {
  MEDIA_TOPIC: "media.topic",
  MEDIA_FANOUT: "media.fanout",
};

export const MEDIA_SERVICE_QUEUES = {
  MEDIA_QUEUE: "MEDIA_QUEUE",
};

export const MEDIA_SERVICE_EVENT = {
  AVATAR_UPLOADED: "media.image.avatar.uploaded",
  POSTER_UPLOADED: "media.image.poster.uploaded",
  BANNER_UPLOADED: "media.image.banner.uploaded",
  THUMBNAIL_UPLOADED: "media.image.thumbnail.uploaded",
  EPISODE_VIDEO_UPLOADED: "media.video.episode_video.uploaded",
} as const;

export const getMediaUploadedRoutingKey = (
  mediaType: string,
  purpose: string,
): string => {
  return `media.${mediaType.toLowerCase()}.${purpose.toLowerCase()}.uploaded`;
};

// uploaded event
const uploadedMediaSchema = z.object({
  objectKey: z.string(),
  ownerId: z.uuidv4(),
  purpose: z.enum(["AVATAR", "POSTER", "BANNER", "EPISODE_VIDEO", "THUMBNAIL"]),
});

export const uploadedMediaEvent = createEventSchema(uploadedMediaSchema);

export type UploadedMediaEvent = z.infer<typeof uploadedMediaEvent>;
