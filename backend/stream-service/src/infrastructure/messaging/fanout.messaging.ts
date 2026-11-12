import { ValidatedVideoInfo } from '@application/ports/IFfmpeg.port';
import { IFanoutEvent } from '@application/ports/IMessaging.port';
import { EventMapper } from '@infrastructure/mappers/event.mapper';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { STREAM_SERVICE_EXCHANGE } from '@packages/messaging';
import { type Channel } from 'amqplib';

@Injectable()
export class FanoutMessaging implements IFanoutEvent, OnModuleInit {
  constructor(
    @Inject('RMQ_PUBLISHER_CHANNEL') private readonly rabbitMQ: Channel,
  ) {}

  async onModuleInit() {
    await this.rabbitMQ.assertExchange(
      STREAM_SERVICE_EXCHANGE.STREAM_FANOUT,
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

    const serializableData = {
      ...data,
      data: {
        ...data.data,
        metadata: {
          ...data.data.metadata,
          durationSeconds: data.data.metadata.durationSeconds.toString(),
        },
      },
    };

    const messageBuffer = Buffer.from(
      JSON.stringify({ pattern: data.event, data: serializableData }),
    );

    this.rabbitMQ.publish(
      STREAM_SERVICE_EXCHANGE.STREAM_FANOUT,
      '',
      messageBuffer,
    );
  }
}
