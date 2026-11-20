import { IAnimePublisherEvent } from '@application/ports/IAnimePublisherEvent.port';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ANIME_SERVICE_EXCHANGE } from '@packages/messaging';
import { type Channel } from 'amqplib';

@Injectable()
export class RabbitMQMessaging implements OnModuleInit, IAnimePublisherEvent {
  constructor(
    @Inject('RMQ_PUBLISHER_CHANNEL') private readonly rabbitMQ: Channel,
  ) {}

  fanoutPublish(pattern: string, payload: unknown) {
    const event = Buffer.from(JSON.stringify({ pattern, data: payload }));

    this.rabbitMQ.publish(ANIME_SERVICE_EXCHANGE.ANIME_FANOUT, pattern, event);
  }

  topicPublish(pattern: string, payload: unknown) {
    const event = Buffer.from(JSON.stringify({ pattern, data: payload }));

    this.rabbitMQ.publish(ANIME_SERVICE_EXCHANGE.ANIME_TOPIC, pattern, event);
  }

  async onModuleInit() {
    await this.rabbitMQ.assertExchange(
      ANIME_SERVICE_EXCHANGE.ANIME_FANOUT,
      'fanout',
      {
        durable: true,
      },
    );

    await this.rabbitMQ.assertExchange(
      ANIME_SERVICE_EXCHANGE.ANIME_TOPIC,
      'topic',
      { durable: true },
    );
  }
}
