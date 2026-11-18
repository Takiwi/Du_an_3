import { IFanoutEvent } from '@application/ports/IFanoutEvent.port';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { MEDIA_SERVICE_EXCHANGE } from '@packages/messaging';
import { type Channel } from 'amqplib';

@Injectable()
export class FanoutMessaging implements OnModuleInit, IFanoutEvent {
  constructor(
    @Inject('RMQ_PUBLISHER_CHANNEL') private readonly rabbitMQ: Channel,
  ) {}

  publish(pattern: string, payload: unknown): void {
    const event = Buffer.from(JSON.stringify({ pattern, data: payload }));

    // Publish to fanout exchange (RabbitMQ fanout will ignore routing key but NestJS client reads pattern inside body)
    this.rabbitMQ.publish(MEDIA_SERVICE_EXCHANGE.MEDIA_FANOUT, pattern, event);
  }

  async onModuleInit() {
    await this.rabbitMQ.assertExchange(
      MEDIA_SERVICE_EXCHANGE.MEDIA_FANOUT,
      'fanout',
      { durable: true },
    );
  }
}
