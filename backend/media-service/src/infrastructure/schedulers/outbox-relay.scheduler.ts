import {
  OUTBOX_EVENT_TOKEN,
  type IOutboxEventRepository,
} from '@domain/repositories/IOutboxEvent.repository';
import { EventMapper } from '@infrastructure/mappers/mediaEvent.mapper';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Interval } from '@nestjs/schedule';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class OutboxPublisher {
  private isRunning = false;

  constructor(
    @Inject(OUTBOX_EVENT_TOKEN)
    private readonly outboxEventRepository: IOutboxEventRepository,
    @Inject('MEDIA_SERVICE') private readonly rabbitClient: ClientProxy,
  ) {}

  @Interval(1000)
  async processOutbox() {
    if (this.isRunning) return;

    this.isRunning = true;

    try {
      const events = await this.outboxEventRepository.findManyByPendingStatus();

      for (const event of events) {
        const data = EventMapper.uploadedMediaMapper(event.objectKey);

        try {
          await lastValueFrom(this.rabbitClient.emit(data.event, data));

          await this.outboxEventRepository.updateStatusOutboxEvent(event.id);
        } catch (error) {
          await this.outboxEventRepository.updateAttemptOutboxEvent(
            event.id,
            String(error),
          );
        }
      }
    } finally {
      this.isRunning = false;
    }
  }
}
