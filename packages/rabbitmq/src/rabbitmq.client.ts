import { Inject, Logger, OnModuleDestroy } from "@nestjs/common";
import { AppError } from "@packages/pattern";
import {
  ConsumeOptions,
  ExchangeOptions,
  QueueOptions,
  RabbitMessage,
  type RabbitmqOptions,
} from "./rabbitmq.types";
import amqp, {
  AmqpConnectionManager,
  ChannelWrapper,
} from "amqp-connection-manager";
import { type ILogger, LOGGER_TOKEN } from "@packages/logging";

export class RabbitmqClient implements OnModuleDestroy {
  private connection?: AmqpConnectionManager;
  private channel?: ChannelWrapper;
  private closing = false;

  constructor(
    private readonly options: RabbitmqOptions,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  async connect(): Promise<void> {
    if (this.connection) {
      await this.channel?.waitForConnect();
      return;
    }

    this.closing = false;

    const connection = amqp.connect(this.options.url, {
      reconnectTimeInSeconds: 5,
    });
    this.connection = connection;

    connection.on("connect", () => {
      this.logger.info("RabbitMQ connected");
    });
    connection.on("connectFailed", ({ err }) => {
      this.logger.error(`RabbitMQ connection failed: ${err.message}`);
    });
    connection.on("disconnect", ({ err }) => {
      if (!this.closing) {
        this.logger.warn(`RabbitMQ disconnected: ${err.message}`);
      }
    });

    const channel = connection.createChannel({ confirm: true });
    this.channel = channel;
    channel.on("error", (err) => {
      this.logger.error(`RabbitMQ channel error: ${err.message}`);
    });

    await connection.connect();
    await channel.waitForConnect();
  }

  private getChannel(): ChannelWrapper {
    if (!this.channel) {
      throw new AppError("CONNECTED_FAIL", "RabbitMQ client is not connected");
    }

    return this.channel;
  }

  async assertExchange(options: ExchangeOptions): Promise<void> {
    await this.getChannel().addSetup(async (channel) => {
      await channel.assertExchange(options.name, options.type, {
        durable: options.durable ?? true,
      });
    });
  }

  async assertQueue(options: QueueOptions): Promise<void> {
    await this.getChannel().addSetup(async (channel) => {
      await channel.assertQueue(options.name, {
        durable: options.durable ?? true,
        deadLetterExchange: options.deadLetterExchange,
        deadLetterRoutingKey: options.deadLetterRoutingKey,
        arguments: options.arguments,
      });
    });
  }

  async bindQueue(
    queue: string,
    exchange: string,
    routingKey: string,
  ): Promise<void> {
    await this.getChannel().addSetup(async (channel) => {
      await channel.bindQueue(queue, exchange, routingKey);
    });
  }

  publish(
    exchange: string,
    routingKey: string,
    message: unknown,
    options?: {
      persistent?: boolean;
      messageId?: string;
      correlationId?: string;
      headers?: Record<string, unknown>;
    },
  ): Promise<boolean> {
    return this.getChannel().publish(
      exchange,
      routingKey,
      Buffer.from(JSON.stringify(message)),
      {
        contentType: "application/json",
        persistent: options?.persistent ?? true,
        messageId: options?.messageId,
        correlationId: options?.correlationId,
        headers: options?.headers,
      },
    );
  }

  async consume<T>(
    options: ConsumeOptions,
    handler: (message: RabbitMessage<T>) => Promise<void>,
  ): Promise<void> {
    const channel = this.getChannel();
    const autoAck = options.autoAck ?? false;

    await channel.addSetup(async (setupChannel) => {
      if (!autoAck) {
        await setupChannel.prefetch(options.prefetch ?? 10);
      }

      await setupChannel.consume(
        options.queue,
        async (message) => {
          // null nghĩa là queue bị huỷ từ phía server
          if (!message) return;

          const nack = (requeue: boolean) => {
            try {
              setupChannel.nack(message, false, requeue);
            } catch (err) {
              this.logger.warn(
                `Could not nack message on queue "${options.queue}": ${(err as Error).message}`,
              );
            }
          };

          // 1. Parse JSON: lỗi ở đây là "poison message", requeue cũng vô ích
          let data: T;
          try {
            data = JSON.parse(message.content.toString()) as T;
          } catch (err) {
            this.logger.error(
              `Invalid JSON on queue "${options.queue}": ${(err as Error).message}`,
            );
            if (!autoAck) nack(false);
            return;
          }

          // 2. Chạy handler
          try {
            await handler({
              data,
              routingKey: message.fields.routingKey,
              exchange: message.fields.exchange,
              messageId: message.properties.messageId,
              correlationId: message.properties.correlationId,
              headers: message.properties.headers,
            });
          } catch (err) {
            this.logger.error(
              `Handler failed on queue "${options.queue}": ${(err as Error).message}`,
            );
            // requeue=false => vào DLQ nếu queue có cấu hình deadLetterExchange
            if (!autoAck) {
              nack(options.requeueOnError ?? false);
            }
            return;
          }

          if (!autoAck) {
            try {
              setupChannel.ack(message);
            } catch (err) {
              this.logger.warn(
                `Could not ack message on queue "${options.queue}": ${(err as Error).message}`,
              );
            }
          }
        },
        { noAck: autoAck },
      );
    });
  }

  async close(): Promise<void> {
    this.closing = true;

    await this.channel?.close();
    await this.connection?.close();

    this.channel = undefined;
    this.connection = undefined;
  }

  // NestJS tự gọi khi app shutdown (cần app.enableShutdownHooks() ở main.ts)
  async onModuleDestroy(): Promise<void> {
    await this.close();
  }
}
