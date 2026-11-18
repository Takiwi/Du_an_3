import { randomUUID } from 'crypto';
import {
  getMediaUploadedRoutingKey,
  MEDIA_SERVICE_EVENT_VERSION,
  uploadedMediaEvent,
} from '@packages/messaging';
import { AppError } from '@packages/pattern';
import { InfrastructureErrorCode } from '../errors/infrastructure.error';
import { type IEventFactory } from '@application/ports/IEventFactory.port';
import { err, ok } from 'neverthrow';

export class EventMapper implements IEventFactory {
  uploadedMediaMapper = (
    objectKey: string,
    ownerId: string,
    purpose: string,
    mediaType: string,
  ) => {
    const eventName = getMediaUploadedRoutingKey(mediaType, purpose);

    const envelop = this.enveloper(eventName);

    const uploadedEvent = uploadedMediaEvent.safeParse(
      Object.assign(envelop, {
        data: { objectKey: objectKey, ownerId: ownerId, purpose: purpose },
      }),
    );

    if (uploadedEvent.error) {
      return err(
        new AppError(
          InfrastructureErrorCode.CONVERT_FAIL,
          `${uploadedEvent.error.message}`,
        ),
      );
    }

    return ok(uploadedEvent.data);
  };

  private enveloper(event: string) {
    const eventId = randomUUID();

    return {
      eventId,
      version: MEDIA_SERVICE_EVENT_VERSION,
      event,
      source: 'Media-service',
      occurredAt: new Date().toLocaleDateString(),
    };
  }
}
