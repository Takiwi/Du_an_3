// import z from "zod";
// import { createEventSchema } from "./base.event";

export const USER_SERVICE_EVENT_VERSION = 1;

export const USER_SERVICE_EXCHANGE = {
  USER_TOPIC: "auth.topic",
};

export const USER_SERVICE_QUEUES = {
  USER_QUEUE: "USER_QUEUE",
};

export const USER_SERVICE_EVENT = {
  USER_CREATED: "account.created",
  USER_UPDATED: "account.updated",
  USER_DELETED: "account.deleted",
};
