import { UpdateAvatarUseCase } from '@application/useCases/profile/updateAvatar.usecase';
import { Controller, Inject } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import {
  MEDIA_SERVICE_EVENT,
  RabbitMqService,
  uploadedMediaEvent,
  USER_MEDIA_TOPOLOGY,
} from '@packages/messaging';

@Controller()
export class MediaEventController {
  constructor(
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
    private readonly rabbitMqService: RabbitMqService,
    private readonly updateAvatarUseCase: UpdateAvatarUseCase,
  ) {}

  @EventPattern(MEDIA_SERVICE_EVENT.AVATAR_UPLOADED)
  async handleAvatar(@Payload() data: unknown, @Ctx() context: RmqContext) {
    const rawData = uploadedMediaEvent.safeParse(data);

    if (rawData.error) {
      this.rabbitMqService.sendToDlq(
        context,
        USER_MEDIA_TOPOLOGY.dlqQueue,
        'Invalid AVATAR_UPLOADED payload',
      );
      return;
    }

    const payload = rawData.data.data;

    if (payload.purpose !== 'AVATAR') {
      this.rabbitMqService.ack(context);
      return;
    }

    const mediaAssetId = payload.objectKey.split('/')[2];
    if (!mediaAssetId) {
      this.logger.warn('Missing mediaAssetId in avatar upload event', {
        objectKey: payload.objectKey,
      });
      this.rabbitMqService.sendToDlq(
        context,
        USER_MEDIA_TOPOLOGY.dlqQueue,
        'Missing mediaAssetId in objectKey',
      );
      return;
    }

    try {
      const result = await this.rabbitMqService.runWithTimeout(
        () => this.updateAvatarUseCase.execute(payload.ownerId, mediaAssetId),
        undefined,
        MEDIA_SERVICE_EVENT.AVATAR_UPLOADED,
      );

      if (result.isErr()) throw result.error;

      this.rabbitMqService.ack(context);
    } catch (error) {
      this.logger.error('Failed to update user avatar', undefined, {
        ownerId: payload.ownerId,
        mediaAssetId,
        error: error instanceof Error ? error.message : String(error),
      });
      this.rabbitMqService.handleRetryOrDlq(
        context,
        USER_MEDIA_TOPOLOGY,
        error,
      );
    }
  }
}
