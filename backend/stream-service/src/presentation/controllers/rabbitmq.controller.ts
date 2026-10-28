import { TranscodeVideoUseCase } from '@application/usecases/transcodeVideo.usecase';
import { Controller, Inject } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import {
  MEDIA_EVENT,
  RabbitMqService,
  uploadedMediaEvent,
  type UploadedMediaEvent,
} from '@packages/messaging';

@Controller()
export class RabbitMqController {
  constructor(
    private readonly rabbitMqService: RabbitMqService,
    private readonly transcodeVideoUseCase: TranscodeVideoUseCase,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  @EventPattern(MEDIA_EVENT.UPLOADED)
  async mediaUploaded(
    @Payload() data: UploadedMediaEvent,
    @Ctx() context: RmqContext,
  ) {
    const media = uploadedMediaEvent.safeParse(data);

    if (media.error) {
      this.rabbitMqService.nack(context);
      return;
    }

    const result = await this.transcodeVideoUseCase.execute(
      media.data.data.objectKey,
    );

    if (result.isErr()) {
      this.logger.error(result.error.message);
      this.rabbitMqService.nack(context);
      return;
    } else {
      this.rabbitMqService.ack(context);
      return;
    }
  }
}
