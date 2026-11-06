import { randomUUID } from 'crypto';
import {
  MEDIA_SERVICE_EVENT,
  MEDIA_SERVICE_EVENT_VERSION,
  uploadedMediaEvent,
} from '@packages/messaging';
import { AppError } from '@packages/pattern';
import { InfrastructureErrorCode } from '../errors/infrastructure.error';

export class EventMapper {
  static uploadedMediaMapper = (objectKey: string) => {
    const envelop = this.enveloper(MEDIA_SERVICE_EVENT.MEDIA_UPLOADED);

    // convert to object
    const key: unknown = JSON.parse(objectKey);

    if (typeof key !== 'object') {
      throw new AppError(
        InfrastructureErrorCode.CONVERT_FAIL,
        `${objectKey} is not a object`,
      );
    }

    const uploadedEvent = uploadedMediaEvent.safeParse(
      Object.assign(envelop, { data: key }),
    );

    if (uploadedEvent.error) {
      throw new AppError(
        InfrastructureErrorCode.CONVERT_FAIL,
        `${uploadedEvent.error.message}`,
      );
    }

    return uploadedEvent.data;
  };

  private static enveloper(event: string) {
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
