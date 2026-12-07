import { HandleTranscodingSuccessUseCase } from '@application/usecases/handleTranscodingSuccess.usecase';
import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { ApiCommonErrors } from '@packages/api-docs';
import {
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
      this.rabbitMqService.nack(context);
      return;
    }

    try {
      const result = await this.handleTranscodingSuccessUseCase.execute({
        data: event.data.data,
      });

      if (result.isErr()) {
        this.rabbitMqService.nack(context);
        throw result.error;
      }

      this.rabbitMqService.ack(context);
      return { test: 'ok' };
    } catch (error) {
      this.rabbitMqService.nack(context);
      throw error;
    }
  }
}
