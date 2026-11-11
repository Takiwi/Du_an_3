import { IFanoutEvent } from '@application/ports/IFanoutEvent.port';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { MEDIA_SERVICE_EXCHANGE } from '@packages/messaging';
import { type Channel } from 'amqplib';

@Injectable()
export class FanoutMessaging implements OnModuleInit, IFanoutEvent {
  constructor(
    @Inject('RMQ_PUBLISHER_CHANNEL') private readonly rabbitMQ: Channel,
  ) {}

  uploadedVideoSuccess(mediaAssetId: string): Promise<void> {
    const event = Buffer.from();

    this.rabbitMQ.publish(MEDIA_SERVICE_EXCHANGE.MEDIA_FANOUT, '');
  }

  async onModuleInit() {
    await this.rabbitMQ.assertExchange(
      MEDIA_SERVICE_EXCHANGE.MEDIA_FANOUT,
      'fanout',
      { durable: true },
    );
  }
}
