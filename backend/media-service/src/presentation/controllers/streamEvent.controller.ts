import { HandleTranscodingSuccessUseCase } from '@application/usecases/handleTranscodingSuccess.usecase';
import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { ApiCommonErrors } from '@packages/api-docs';
import {
  MEDIA_STREAM_TOPOLOGY,
  RabbitMqService,
  STREAM_SERVICE_EVENT,
  transcodingVideoEvent,
  type TranscodingVideoEvent,
} from '@packages/messaging';

@ApiCommonErrors()
@Controller()
export class StreamEventController {
  constructor(
    private readonly rabbitMqService: RabbitMqService,
    private readonly handleTranscodingSuccessUseCase: HandleTranscodingSuccessUseCase,
  ) {}

  @EventPattern(STREAM_SERVICE_EVENT.STREAM_TRANSCODING_SUCCESSES)
  async transcodingSuccesses(
    @Payload() data: TranscodingVideoEvent,
    @Ctx() context: RmqContext,
  ) {
    const event = transcodingVideoEvent.safeParse(data);

    if (event.error) {
      this.rabbitMqService.sendToDlq(
        context,
        MEDIA_STREAM_TOPOLOGY.dlqQueue,
        'Invalid STREAM_TRANSCODING_SUCCESSES payload',
      );
      return;
    }

    try {
      const result = await this.rabbitMqService.runWithTimeout(
        () =>
          this.handleTranscodingSuccessUseCase.execute({
            data: event.data.data,
          }),
        undefined,
        STREAM_SERVICE_EVENT.STREAM_TRANSCODING_SUCCESSES,
      );

      if (result.isErr()) throw result.error;

      this.rabbitMqService.ack(context);
    } catch (error) {
      this.rabbitMqService.handleRetryOrDlq(
        context,
        MEDIA_STREAM_TOPOLOGY,
        error,
      );
    }
  }
}
