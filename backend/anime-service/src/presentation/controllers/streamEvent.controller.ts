import { UpdateEpisodeStatusUseCase } from '@application/usecase/episode/updateEpisodeStatus.usecase';
import { Controller, Inject } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import {
  ANIME_STREAM_TOPOLOGY,
  RabbitMqService,
  STREAM_SERVICE_EVENT,
  transcodingVideoEvent,
  type TranscodingVideoEvent,
} from '@packages/messaging';

@Controller()
export class StreamEventController {
  constructor(
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
    private readonly rabbitMqService: RabbitMqService,
    private readonly updateEpisodeStatusUseCase: UpdateEpisodeStatusUseCase,
  ) {}

  @EventPattern(STREAM_SERVICE_EVENT.STREAM_TRANSCODING_SUCCESSES)
  async transcodeSuccess(
    @Payload() data: TranscodingVideoEvent,
    @Ctx() context: RmqContext,
  ) {
    const event = transcodingVideoEvent.safeParse(data);

    if (event.error) {
      this.rabbitMqService.sendToDlq(
        context,
        ANIME_STREAM_TOPOLOGY.dlqQueue,
        'Invalid STREAM_TRANSCODING_SUCCESSES payload',
      );
      return;
    }

    try {
      const result = await this.rabbitMqService.runWithTimeout(
        () =>
          this.updateEpisodeStatusUseCase.execute({
            videoMediaId: event.data.data.mediaAssetId,
            status: 'READY',
            duration: event.data.data.metadata.durationSeconds,
          }),
        undefined,
        STREAM_SERVICE_EVENT.STREAM_TRANSCODING_SUCCESSES,
      );

      if (result.isErr()) throw result.error;

      this.rabbitMqService.ack(context);
    } catch (error) {
      this.logger.error(
        `Failed to update episode status on transcode success: ${error instanceof Error ? error.message : String(error)}`,
      );
      this.rabbitMqService.handleRetryOrDlq(
        context,
        ANIME_STREAM_TOPOLOGY,
        error,
      );
    }
  }
}
