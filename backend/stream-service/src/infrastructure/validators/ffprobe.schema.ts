import { z } from 'zod';

const videoFormatSchema = z
  .object({
    filename: z.string().optional(),
    nb_streams: z.number().optional(),
    nb_programs: z.number().optional(),
    format_name: z.string().optional(),
    format_long_name: z.string().optional(),
    start_time: z.string().optional(),
    duration: z.string().optional(),
    size: z.string().optional(),
    bit_rate: z.string().optional(),
    probe_score: z.number().optional(),
    tags: z.record(z.string(), z.string()).optional(),
  })
  .loose();

const videoStreamSchema = z
  .object({
    index: z.number().optional(),
    codec_name: z.string().optional(),
    codec_long_name: z.string().optional(),
    profile: z.string().optional(),
    codec_type: z.string().optional(),
    codec_tag_string: z.string().optional(),
    codec_tag: z.string().optional(),
    width: z.number().optional(),
    height: z.number().optional(),
    coded_width: z.number().optional(),
    coded_height: z.number().optional(),
    pix_fmt: z.string().optional(),
    sample_rate: z.string().optional(),
    channels: z.number().optional(),
    channel_layout: z.string().optional(),
    r_frame_rate: z.string().optional(),
    avg_frame_rate: z.string().optional(),
    time_base: z.string().optional(),
    start_time: z.string().optional(),
    duration: z.string().optional(),
    bit_rate: z.string().optional(),
    nb_frames: z.string().optional(),
    tags: z.record(z.string(), z.string()).optional(),
  })
  .loose();

export const videoMetadataSchema = z
  .object({
    format: videoFormatSchema.optional(),
    streams: z.array(videoStreamSchema).optional(),
  })
  .loose();

export type VideoFormat = z.infer<typeof videoFormatSchema>;
export type VideoStream = z.infer<typeof videoStreamSchema>;
export type VideoMetadata = z.infer<typeof videoMetadataSchema>;
