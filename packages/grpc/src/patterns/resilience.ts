import { status } from "@grpc/grpc-js";
import { Observable, retry, throwError, timeout, timer } from "rxjs";

const RETRYABLE = new Set([status.UNAVAILABLE, status.RESOURCE_EXHAUSTED]);

interface Opts {
  timeoutMs?: number;
  retries?: number;
  baseMs?: number;
  idempotent?: boolean;
}

export const withResilience =
  <T>({
    timeoutMs = 3000,
    retries = 2,
    baseMs = 200,
    idempotent = false,
  }: Opts = {}) =>
  (source: Observable<T>) => {
    return source.pipe(
      timeout(timeoutMs),
      retry({
        count: retries,
        delay: (err, attempt) => {
          const isTimeout =
            err?.name === "TimeoutError" ||
            err?.code === status.DEADLINE_EXCEEDED;

          const ok = RETRYABLE.has(err?.code) || (isTimeout && idempotent);

          if (!ok) return throwError(() => err);

          const backoff = Math.min(baseMs * 2 ** (attempt - 1), 2000);

          return timer(backoff * (0.5 + Math.random() / 2));
        },
      }),
    );
  };
