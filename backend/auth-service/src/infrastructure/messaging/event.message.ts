import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { AUTH_SERVICE_EXCHANGE } from '@packages/messaging';
import { type Channel } from 'amqplib';

@Injectable()
export class EventMessage implements OnModuleInit {
  constructor(
    @Inject('RMQ_PUBLISHER_CHANNEL') private readonly rabbitMQ: Channel,
  ) {}

  emitEvent(event: string, payload: unknown): Promise<void> {
    const body = Buffer.from(JSON.stringify({ pattern: event, data: payload }));

    const sent = this.rabbitMQ.publish(
      AUTH_SERVICE_EXCHANGE.AUTH_TOPIC,
      event,
      body,
      { persistent: true },
    );

    if (!sent) {
      return Promise.reject(
        new Error(`RabbitMQ channel write buffer full for event: ${event}`),
      );
    }

    return Promise.resolve();
  }

  async onModuleInit(): Promise<void> {
    await this.rabbitMQ.assertExchange(
      AUTH_SERVICE_EXCHANGE.AUTH_TOPIC,
      'topic',
      { durable: true },
    );
  }
}
