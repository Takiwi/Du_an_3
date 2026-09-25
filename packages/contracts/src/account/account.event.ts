import z from "zod";
import { createEventSchema } from "../base/base.event";

export const ACCOUNT_EVENT_SCHEMA_VERSION = 1;

// created event
const createdAccountSchema = z.object({
  id: z.uuidv4(),
  username: z.string(),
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
export const deletedAccountSchema = createdAccountSchema.pick({ id: true });

export type DeletedAccountEvent = z.infer<typeof deletedAccountSchema>;
