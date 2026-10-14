import { EventMapper } from '@infrastructure/mappers/mediaEvent.mapper';
import { OutboxEventRepository } from '@infrastructure/repositories/outboxEvent.repository';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Interval } from '@nestjs/schedule';

@Injectable()
export class OutboxPublisher {
  private isRunning = false;

  constructor(
    private readonly outboxEventRepository: OutboxEventRepository,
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
          this.rabbitClient.emit(data.event, data);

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
