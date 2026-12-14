import { createRetryTiers, RetryTopologyConfig } from "./base.event";

export const USER_SERVICE_EVENT_VERSION = 1;

export const USER_AUTH_QUEUES = {
  MAIN_QUEUE: "user.auth.main",
  DLQ_QUEUE: "user.auth.dlq",
} as const;

export const USER_ANIME_QUEUES = {
  MAIN_QUEUE: "user.anime.main",
  DLQ_QUEUE: "user.anime.dlq",
} as const;

export const USER_MEDIA_QUEUES = {
  MAIN_QUEUE: "user.media.main",
  DLQ_QUEUE: "user.media.dlq",
} as const;

export const USER_AUTH_RETRY_TIERS = createRetryTiers("user.auth");
export const USER_ANIME_RETRY_TIERS = createRetryTiers("user.anime");
export const USER_MEDIA_RETRY_TIERS = createRetryTiers("user.media");

export const USER_AUTH_TOPOLOGY: RetryTopologyConfig = {
  mainQueue: USER_AUTH_QUEUES.MAIN_QUEUE,
  retryQueues: USER_AUTH_RETRY_TIERS,
  dlqQueue: USER_AUTH_QUEUES.DLQ_QUEUE,
};

export const USER_ANIME_TOPOLOGY: RetryTopologyConfig = {
  mainQueue: USER_ANIME_QUEUES.MAIN_QUEUE,
  retryQueues: USER_ANIME_RETRY_TIERS,
  dlqQueue: USER_ANIME_QUEUES.DLQ_QUEUE,
};

export const USER_MEDIA_TOPOLOGY: RetryTopologyConfig = {
  mainQueue: USER_MEDIA_QUEUES.MAIN_QUEUE,
  retryQueues: USER_MEDIA_RETRY_TIERS,
  dlqQueue: USER_MEDIA_QUEUES.DLQ_QUEUE,
};

export const USER_RETRY_TOPOLOGIES: RetryTopologyConfig[] = [
  USER_AUTH_TOPOLOGY,
  USER_ANIME_TOPOLOGY,
  USER_MEDIA_TOPOLOGY,
];
