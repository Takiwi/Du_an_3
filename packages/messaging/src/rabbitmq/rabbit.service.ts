import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { RmqContext, RmqOptions, Transport } from "@nestjs/microservices";
import {
  GLOBAL_DLX_EXCHANGE,
  RetryTopologyConfig,
} from "../contracts/base.event";
import {
  buildRabbitmqUri,
  DEFAULT_RMQ_HEARTBEAT_SECONDS,
  DEFAULT_RMQ_PREFETCH_COUNT,
  DEFAULT_RMQ_SOCKET_TIMEOUT_MS,
} from "./rabbit.utils";

export interface PubSubExchangeOptions {
  name: string;
  type?: "topic" | "direct" | "fanout";
}

export interface ConsumerExtraOptions {
  dlqQueue?: string;
  prefetchCount?: number;
  socketTimeoutMs?: number;
}

export interface RetryOutcome {
  action: "retry" | "dlq";
  retryCount: number;
  targetQueue: string;
}

@Injectable()
export class RabbitMqService {
  constructor(private readonly configService: ConfigService) {}

  getOptions(queue: string, noAck = false): RmqOptions {
    const rabbitmqUri = buildRabbitmqUri(this.configService);
    return {
      transport: Transport.RMQ,
      options: {
        urls: [rabbitmqUri],
        queue,
        noAck,
        persistent: true,
        prefetchCount: DEFAULT_RMQ_PREFETCH_COUNT,
        isGlobalPrefetchCount: false,
        queueOptions: {
          durable: true,
        },
        socketOptions: {
          timeout: DEFAULT_RMQ_SOCKET_TIMEOUT_MS,
          heartbeatIntervalInSeconds: DEFAULT_RMQ_HEARTBEAT_SECONDS,
        },
      },
    };
  }

  /**
   * Builds NestJS RMQ microservice options for pub/sub exchanges (topic, fanout, direct),
   * keeping queue arguments aligned with RabbitMqModule.registerRetryTopology.
   */
  getConsumerOptions(
    queue: string,
    noAck = false,
    exchange?: PubSubExchangeOptions,
    extra?: ConsumerExtraOptions,
  ): RmqOptions {
    const rabbitmqUri = buildRabbitmqUri(this.configService);

    const queueOptions: NonNullable<RmqOptions["options"]>["queueOptions"] = {
      durable: true,
    };

    if (extra?.dlqQueue) {
      queueOptions.arguments = {
        "x-dead-letter-exchange": GLOBAL_DLX_EXCHANGE,
        "x-dead-letter-routing-key": extra.dlqQueue,
      };
    }

    const options: RmqOptions["options"] = {
      urls: [rabbitmqUri],
      queue,
      noAck,
      persistent: true,
      prefetchCount: extra?.prefetchCount ?? DEFAULT_RMQ_PREFETCH_COUNT,
      isGlobalPrefetchCount: false,
      queueOptions,
      socketOptions: {
        timeout: extra?.socketTimeoutMs ?? DEFAULT_RMQ_SOCKET_TIMEOUT_MS,
        heartbeatIntervalInSeconds: DEFAULT_RMQ_HEARTBEAT_SECONDS,
      },
    };

    if (exchange) {
      options.exchange = exchange.name;
      options.exchangeType = exchange.type || "topic";
      options.wildcards = true;
    }

    return {
      transport: Transport.RMQ,
      options,
    };
  }

  /** @deprecated Use getConsumerOptions instead. */
  getOptionsTopic(
    queue: string,
    noAck = false,
    exchange?: PubSubExchangeOptions,
    extra?: ConsumerExtraOptions,
  ): RmqOptions {
    return this.getConsumerOptions(queue, noAck, exchange, extra);
  }

  ack(context: RmqContext): void {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    channel.ack(originalMsg);
  }

  nack(context: RmqContext, requeue = false): void {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    channel.nack(originalMsg, false, requeue);
  }

  /**
   * Executes an async consumer handler with an upper-bound timeout.
   */
  async runWithTimeout<T>(
    task: () => Promise<T>,
    timeoutMs = DEFAULT_RMQ_SOCKET_TIMEOUT_MS,
    label = "RabbitMQ message handler",
  ): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error(`${label} timed out after ${timeoutMs}ms`));
      }, timeoutMs);
    });

    try {
      return await Promise.race([task(), timeoutPromise]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  /**
   * Routes a failed message through configured retry tiers (5s -> 30s -> 5m)
   * via GLOBAL_DLX_EXCHANGE, or moves it to the dead-letter queue once exhausted.
   */
  handleRetryOrDlq(
    context: RmqContext,
    topology: RetryTopologyConfig,
    error?: unknown,
  ): RetryOutcome {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    const headers = (originalMsg.properties?.headers ?? {}) as Record<
      string,
      unknown
    >;

    const currentRetryCount = Number(headers["x-retry-count"] ?? 0);
    const errorMessage =
      error instanceof Error ? error.message : error ? String(error) : undefined;

    const nextTier = topology.retryQueues[currentRetryCount];
    if (nextTier) {
      channel.publish(
        GLOBAL_DLX_EXCHANGE,
        nextTier.queue,
        originalMsg.content,
        {
          persistent: true,
          contentType: originalMsg.properties?.contentType,
          headers: {
            ...headers,
            "x-retry-count": currentRetryCount + 1,
            ...(errorMessage ? { "x-last-error": errorMessage } : {}),
          },
        },
      );
      channel.ack(originalMsg);

      return {
        action: "retry",
        retryCount: currentRetryCount + 1,
        targetQueue: nextTier.queue,
      };
    }

    this.sendToDlq(context, topology.dlqQueue, errorMessage);
    return {
      action: "dlq",
      retryCount: currentRetryCount,
      targetQueue: topology.dlqQueue,
    };
  }

  /**
   * Immediately sends an unrecoverable message (e.g. invalid schema) to the DLQ and acks it.
   */
  sendToDlq(context: RmqContext, dlqQueue: string, reason?: string): void {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    const headers = (originalMsg.properties?.headers ?? {}) as Record<
      string,
      unknown
    >;

    channel.publish(GLOBAL_DLX_EXCHANGE, dlqQueue, originalMsg.content, {
      persistent: true,
      contentType: originalMsg.properties?.contentType,
      headers: {
        ...headers,
        ...(reason ? { "x-dlq-reason": reason } : {}),
      },
    });
    channel.ack(originalMsg);
  }
}
