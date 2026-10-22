import { Controller } from '@nestjs/common';
import { EventPattern } from '@nestjs/microservices';
import { STREAM_EVENT } from '@packages/messaging';

@Controller()
export class StreamEvent {
  constructor() {}

  @EventPattern(STREAM_EVENT.TRANSCODING_SUCCESSES)
  async transcodingSuccesses() {}
}
