export interface RabbitmqOptions {
  url: string;
}

export interface ExchangeOptions {
  name: string;
  type: "direct" | "topic" | "fanout" | "headers";
  durable?: boolean;
}

export interface QueueOptions {
  name: string;
  durable?: boolean;
  /** Message bị nack (requeue=false) sẽ được đẩy sang exchange này */
  deadLetterExchange?: string;
  /** Routing key khi đẩy sang DLX. Mặc định giữ routing key gốc */
  deadLetterRoutingKey?: string;
  /** Các argument tuỳ chọn khác (x-message-ttl, x-max-length, ...) */
  arguments?: Record<string, unknown>;
}

export interface ConsumeMessage {
  content: Buffer;
  fields: {
    routingKey: string;
    exchange: string;
  };
  properties: {
    messageId?: string;
    correlationId?: string;
    contentType?: string;
    headers?: Record<string, unknown>;
  };
}

export interface ConsumeOptions {
  queue: string;
  autoAck?: boolean;
  /** Số message tối đa chưa ack cùng lúc. Mặc định 10. Bị bỏ qua nếu autoAck = true */
  prefetch?: number;
  /** Requeue message khi handler lỗi. Mặc định false (đi vào DLQ nếu có) */
  requeueOnError?: boolean;
}

export type MessageHandler = (message: ConsumeMessage) => Promise<void> | void;

export interface RabbitMessage<T = unknown> {
  data: T;

  routingKey: string;
  exchange: string;

  messageId?: string;
  correlationId?: string;
  headers?: Record<string, unknown>;
}
