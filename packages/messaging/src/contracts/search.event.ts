import { createRetryTiers, RetryTopologyConfig } from "./base.event";

export const SEARCH_SERVICE_EVENT_VERSION = 1;

export const SEARCH_SERVICE_EXCHANGE = {
  SEARCH_TOPIC: "search.topic",
  SEARCH_FANOUT: "search.fanout",
};

export const SEARCH_SERVICE_QUEUES = {
  SEARCH_QUEUE: "SEARCH_QUEUE",
};

export const SEARCH_ANIME_QUEUES = {
  MAIN_QUEUE: "search.anime.main",
  DLQ_QUEUE: "search.anime.dlq",
} as const;

export const SEARCH_ANIME_TOPOLOGY: RetryTopologyConfig = {
  mainQueue: SEARCH_ANIME_QUEUES.MAIN_QUEUE,
  retryQueues: createRetryTiers("search.anime"),
  dlqQueue: SEARCH_ANIME_QUEUES.DLQ_QUEUE,
};

export const SEARCH_SERVICE_EVENT = {
  SEARCH_CREATED: "search.created",
  SEARCH_UPDATED: "search.updated",
  SEARCH_DELETED: "search.deleted",
};
