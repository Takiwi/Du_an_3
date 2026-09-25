import { CreateProfileUseCase } from '@application/useCases/createProfile/createProfile.usecase';
import { Controller } from '@nestjs/common';
import {
  Ctx,
  MessagePattern,
  Payload,
  RmqContext,
} from '@nestjs/microservices';
import { createdAccountEvent } from '@packages/contracts';

@Controller()
export class RabbitMqController {
  constructor(private readonly createProfileUseCase: CreateProfileUseCase) {}

  @MessagePattern('auth.CreatedAccount')
  async createdAccount(@Payload() data: unknown, @Ctx() context: RmqContext) {
    const originalMsg = context.getMessage();
    const channel = context.getChannelRef();

    const result = createdAccountEvent.safeParse(data);

    if (result.error) {
      channel.nack(originalMsg);
      return;
    }

    await this.createProfileUseCase.execute(result.data.data);
  }
}
