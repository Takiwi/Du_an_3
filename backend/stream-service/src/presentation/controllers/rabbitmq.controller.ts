import { TranscodeVideoUseCase } from '@application/usecases/transcodeVideo.usecase';
import { Controller, Inject } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { ApiCommonErrors } from '@packages/api-docs';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import {
  MEDIA_SERVICE_EVENT,
  RabbitMqService,
  uploadedMediaEvent,
  type UploadedMediaEvent,
} from '@packages/messaging';

@ApiCommonErrors()
@Controller()
export class RabbitMqController {
  constructor(
    private readonly rabbitMqService: RabbitMqService,
    private readonly transcodeVideoUseCase: TranscodeVideoUseCase,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  @EventPattern(MEDIA_SERVICE_EVENT.EPISODE_VIDEO_UPLOADED)
  async mediaUploaded(
    @Payload() data: UploadedMediaEvent,
    @Ctx() context: RmqContext,
  ) {
    const media = uploadedMediaEvent.safeParse(data);

    if (media.error) {
      this.logger.error(
        `Validation failed for EPISODE_VIDEO_UPLOADED event: ${media.error.message}`,
        new Error(media.error.message),
        {
          receivedData: typeof data === 'object' ? data : { data },
          issues: media.error.issues,
        },
      );
      this.rabbitMqService.nack(context);
      return;
    }

    if (media.data.data.purpose !== 'EPISODE_VIDEO') {
      this.rabbitMqService.ack(context);
      return;
    }

    try {
      const result = await this.transcodeVideoUseCase.execute(
        media.data.data.objectKey,
      );

      if (result.isErr()) {
        this.logger.error(
          `Transcode failed for objectKey: ${media.data.data.objectKey} - [${result.error.code}]: ${result.error.message}`,
        );
        this.rabbitMqService.nack(context);
        return;
      }

      this.rabbitMqService.ack(context);
    } catch (error) {
      this.logger.error(
        `Unexpected error transcoding objectKey: ${media.data.data.objectKey}: ${error instanceof Error ? error.message : String(error)}`,
      );
      this.rabbitMqService.nack(context);
      throw error;
    }
  }
}
