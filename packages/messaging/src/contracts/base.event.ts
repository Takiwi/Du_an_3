import z from "zod";

const baseEventSchema = z.object({
  eventId: z.string(),
  version: z.number(),
  event: z.string(),
  source: z.string(),
  occurredAt: z.string(),
});

export const GLOBAL_DLX_EXCHANGE = "global.dlx.events";

export interface RetryTierConfig {
  queue: string;
  delayMs: number;
}

export interface RetryTopologyConfig {
  mainQueue: string;
  retryQueues: RetryTierConfig[];
  dlqQueue: string;
}

export const DEFAULT_RETRY_DELAYS_MS = [5_000, 30_000, 300_000] as const;

export const createRetryTiers = (prefix: string): RetryTierConfig[] => [
  { queue: `${prefix}.retry.5s`, delayMs: DEFAULT_RETRY_DELAYS_MS[0] },
  { queue: `${prefix}.retry.30s`, delayMs: DEFAULT_RETRY_DELAYS_MS[1] },
  { queue: `${prefix}.retry.5m`, delayMs: DEFAULT_RETRY_DELAYS_MS[2] },
];

export const createEventSchema = <T extends z.ZodRawShape>(
  baseSchema: z.ZodObject<T>,
) => {
  return baseEventSchema.extend({
    data: baseSchema,
  });
};
