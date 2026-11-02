import { z } from "zod";

export function parseResponse<T extends z.ZodType>(
  schema: T,
  data: unknown,
): z.infer<T> {
  const result = schema.safeParse(data);

  if (!result.success) {
    console.error("[API CONTRACT VIOLATION]", result.error);

    throw new Error("Invalid API response");
  }

  return result.data as z.infer<typeof schema>;
}
