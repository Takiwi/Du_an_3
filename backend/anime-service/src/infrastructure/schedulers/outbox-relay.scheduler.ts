import {
  ANIME_PUBLISH_EVENT,
  type IAnimePublisherEvent,
} from '@application/ports/IAnimePublisherEvent.port';
import {
  type IOutboxEventRepository,
  OUTBOX_PATTERN_TOKEN,
} from '@domain/repositories/IOutbox.repository';
import { Inject, Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';

@Injectable()
export class OutboxPublisher {
  private isRunning = false;

  constructor(
    @Inject(OUTBOX_PATTERN_TOKEN)
    private readonly outboxEventRepository: IOutboxEventRepository,
    @Inject(ANIME_PUBLISH_EVENT)
    private readonly animePublisherEvent: IAnimePublisherEvent,
  ) {}

  @Interval(1000)
  async processOutbox() {
    if (this.isRunning) return;

    this.isRunning = true;

    try {
      const events = await this.outboxEventRepository.findManyByPendingStatus();

      for (const event of events) {
        try {
          await this.animePublisherEvent.topicPublish(
            event.eventType,
            event.payload,
          );

          await this.outboxEventRepository.updateStatusOutboxEvent(
            event.eventId,
            'PUBLISHED',
          );
        } catch (error) {
          await this.outboxEventRepository.updateAttemptOutboxEvent(
            event.eventId,
            String(error),
          );
        }
      }
    } finally {
      this.isRunning = false;
    }
  }
}
