import { ValidatedVideoInfo } from '@application/ports/IFfmpeg.port';
import { IMediaAssetEvent } from '@application/ports/IMessaging.port';
import { EventMapper } from '@infrastructure/mappers/event.mapper';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { STREAM_EXCHANGE } from '@packages/messaging';
import { type Channel } from 'amqplib';

@Injectable()
export class MediaAssetMessaging implements IMediaAssetEvent, OnModuleInit {
  constructor(
    @Inject('RMQ_PUBLISHER_CHANNEL') private readonly rabbitMQ: Channel,
  ) {}

  async onModuleInit() {
    await this.rabbitMQ.assertExchange(
      STREAM_EXCHANGE.STREAM_FANOUT,
      'fanout',
      {
        durable: true,
      },
    );
  }

  transcodingSuccessful(mediaAssetId: string, metadata: ValidatedVideoInfo) {
    const data = EventMapper.toTranscodingSuccessesEvent(
      mediaAssetId,
      metadata,
    );

    const messageBuffer = Buffer.from(
      JSON.stringify({ pattern: data.event, data }),
    );

    this.rabbitMQ.publish(STREAM_EXCHANGE.STREAM_FANOUT, '', messageBuffer);
  }
}
