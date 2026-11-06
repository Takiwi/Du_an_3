import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  type IOutboxEventRepository,
  OUTBOX_PATTERN_TOKEN,
} from '@domain/repositories/IOutbox.repository';
import { EpisodeEvent } from '@infrastructure/mappers/episodeEvent.mapper';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Interval } from '@nestjs/schedule';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class OutboxPublisher {
  private isRunning = false;

  constructor(
    @Inject(OUTBOX_PATTERN_TOKEN)
    private readonly outboxEventRepository: IOutboxEventRepository,
    @Inject('MEDIA_SERVICE') private readonly rabbitClient: ClientProxy,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  @Interval(1000)
  async processOutbox() {
    if (this.isRunning) return;

    this.isRunning = true;

    try {
      const events = await this.outboxEventRepository.findManyByPendingStatus();

      for (const event of events) {
        const data = EpisodeEvent.deletedEpisodeEventMapper(event.id);

        try {
          await this.unitOfWork.runInTransaction(async () => {
            await lastValueFrom(this.rabbitClient.emit(data.event, data));

            await this.outboxEventRepository.updateStatusOutboxEvent(
              event.id,
              'PUBLISHED',
            );
          });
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
