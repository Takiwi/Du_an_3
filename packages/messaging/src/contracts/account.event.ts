import z from "zod";
import { createEventSchema } from "./base.event";

export const ACCOUNT_EVENT_SCHEMA_VERSION = 1;

export const AUTH_EXCHANGE = {
  AUTH_TOPIC: "auth.topic",
};

export const AUTH_QUEUES = {
  AUTH_SERVICE_QUEUE: "AUTH_SERVICE_QUEUE",
};

export const ACCOUNT_EVENT = {
  CREATED: "account.created",
  UPDATED: "account.updated",
  DELETED: "account.deleted",
};

// created event
const createdAccountSchema = z.object({
  id: z.uuidv4(),
  email: z.email(),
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
