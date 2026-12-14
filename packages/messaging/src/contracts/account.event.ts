import z from "zod";
import { createEventSchema } from "./base.event";

export const AUTH_SERVICE_EVENT_VERSION = 1;

export const AUTH_SERVICE_EXCHANGE = {
  AUTH_TOPIC: "auth.topic",
};

export const AUTH_SERVICE_QUEUES = {
  MAIN_QUEUE: "auth.main",
  DLQ_QUEUE: "auth.dlq",
};

export const AUTH_RETRY_TIERS = [
  { queue: `auth.retry.5s`, delayMs: 5_000 },
  { queue: `auth.retry.30s`, delayMs: 30_000 },
  { queue: `auth.retry.5m`, delayMs: 300_000 },
];

export const AUTH_SERVICE_EVENT = {
  ACCOUNT_CREATED: "account.created",
  ACCOUNT_UPDATED: "account.updated",
  ACCOUNT_DELETED: "account.deleted",
};

// created event
const createdAccountSchema = z.object({
  id: z.uuidv4(),
  email: z.email(),
  username: z.string(),
});

export const createdAccountEvent = createEventSchema(createdAccountSchema);

export type CreatedAccountEvent = z.infer<typeof createdAccountEvent>;

// updated event
export const updatedAccountEvent = createEventSchema(
  createdAccountSchema.partial().required({ id: true }),
);

export type UpdateAccountEvent = z.infer<typeof updatedAccountEvent>;

// deleted event
const deletedAccountSchema = createdAccountSchema.pick({ id: true });
export const deletedAccountEvent = createEventSchema(deletedAccountSchema);

export type DeletedAccountEvent = z.infer<typeof deletedAccountEvent>;
