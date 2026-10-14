import { randomUUID } from 'crypto';
import {
  MEDIA_EVENT,
  MEDIA_EVENT_SCHEMA_VERSION,
  uploadedMediaEvent,
} from '@packages/messaging';
import { AppError } from '@packages/pattern';

export class EventMapper {
  static uploadedMediaMapper = (objectKey: string) => {
    const envelop = this.enveloper(MEDIA_EVENT.UPLOADED);

    const uploadedEvent = uploadedMediaEvent.safeParse({
      data: {
        objectKey,
      },
      ...envelop,
    });

    if (uploadedEvent.error) {
      throw new AppError('CONVERT_FAIL', `${uploadedEvent.error.message}`);
    }

    return uploadedEvent.data;
  };

  private static enveloper(event: string) {
    const eventId = randomUUID();

    return {
      eventId,
      version: MEDIA_EVENT_SCHEMA_VERSION,
      event,
      source: 'Media-service',
      occurredAt: new Date().toLocaleDateString(),
    };
  }
}
