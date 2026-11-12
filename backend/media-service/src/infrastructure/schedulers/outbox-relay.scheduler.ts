import {
  FANOUT_EVENT_TOKEN,
  type IFanoutEvent,
} from '@application/ports/IFanoutEvent.port';
import {
  OUTBOX_EVENT_TOKEN,
  type IOutboxEventRepository,
} from '@domain/repositories/IOutboxEvent.repository';
import { Inject, Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';

@Injectable()
export class OutboxPublisher {
  private isRunning = false;

  constructor(
    @Inject(OUTBOX_EVENT_TOKEN)
    private readonly outboxEventRepository: IOutboxEventRepository,
    @Inject(FANOUT_EVENT_TOKEN)
    private readonly fanoutEvent: IFanoutEvent,
  ) {}

  @Interval(1000)
  async processOutbox() {
    if (this.isRunning) return;

    this.isRunning = true;

    try {
      const events = await this.outboxEventRepository.findManyByPendingStatus();

      for (const event of events) {
        try {
          this.fanoutEvent.uploadedVideoSuccess(event.eventType, event.payload);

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
