import { Controller } from '@nestjs/common';
import { GrpcMethod, Payload } from '@nestjs/microservices';

@Controller()
export class GRpcController {
  @GrpcMethod('', '')
  createEpisodeSignedUrl(@Payload() data: unknown) {}
}
