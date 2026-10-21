import { IMediaAssetEvent } from '@application/ports/IMessaging.port';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class MediaAssetMessaging implements IMediaAssetEvent {
  constructor(
    @Inject('RABBITMQ_CLIENT') private readonly rabbitMQ: ClientProxy,
  ) {}

  transcodingSuccessful() {
    throw new Error('Method not implemented.');
  }
}
