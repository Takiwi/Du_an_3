import { ValidatedVideoInfo } from '@application/ports/IFfmpeg.port';
import { IMediaAssetEvent } from '@application/ports/IMessaging.port';
import { EventMapper } from '@infrastructure/mappers/event.mapper';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class MediaAssetMessaging implements IMediaAssetEvent {
  constructor(
    @Inject('RABBITMQ_CLIENT') private readonly rabbitMQ: ClientProxy,
  ) {}

  transcodingSuccessful(mediaAssetId: string, metadata: ValidatedVideoInfo) {
    const data = EventMapper.toTranscodingSuccessesEvent(
      mediaAssetId,
      metadata,
    );

    this.rabbitMQ.emit(data.event, data);
  }
}
