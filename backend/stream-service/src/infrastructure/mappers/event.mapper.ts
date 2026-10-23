import { ValidatedVideoInfo } from '@application/ports/IFfmpeg.port';
import { InfrastructureErrorCode } from '@infrastructure/errors/infrastrucures.erorr';
import {
  STREAM_EVENT,
  STREAM_EVENT_SCHEMA_VERSION,
  transcodingVideoEvent,
} from '@packages/messaging';
import { AppError } from '@packages/pattern';
import { randomUUID } from 'crypto';

export class EventMapper {
  static toTranscodingSuccessesEvent(
    mediaAssetId: string,
    metadata: ValidatedVideoInfo,
  ) {
    const envelop = this.enveloper(STREAM_EVENT.TRANSCODING_SUCCESSES);

    const transcodingEvent = transcodingVideoEvent.safeParse({
      data: { mediaAssetId, metadata },
      ...envelop,
    });

    if (transcodingEvent.error) {
      throw new AppError(
        InfrastructureErrorCode.CONVERT_FAIL,
        `${transcodingEvent.error.message}`,
      );
    }

    return transcodingEvent.data;
  }

  private static enveloper(event: string) {
    const eventId = randomUUID();

    return {
      eventId,
      version: STREAM_EVENT_SCHEMA_VERSION,
      event,
      source: 'Media-service',
      occurredAt: new Date().toLocaleDateString(),
    };
  }
}
