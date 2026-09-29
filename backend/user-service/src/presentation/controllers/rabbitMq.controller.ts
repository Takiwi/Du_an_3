import { CreateProfileUseCase } from '@application/useCases/createProfile/createProfile.usecase';
import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import {
  ACCOUNT_EVENT,
  createdAccountEvent,
  RabbitMqService,
} from '@packages/messaging';

@Controller()
export class RabbitMqController {
  constructor(
    private readonly rabbitMqService: RabbitMqService,
    private readonly createProfileUseCase: CreateProfileUseCase,
  ) {}

  @EventPattern(ACCOUNT_EVENT.CREATED)
  async createdAccount(@Payload() data: unknown, @Ctx() context: RmqContext) {
    const decode = createdAccountEvent.safeParse(data);

    if (decode.error) {
      this.rabbitMqService.nack(context);
      return;
    }

    const result = await this.createProfileUseCase.execute(decode.data.data);

    if (result.isErr()) {
      throw result.error;
    }

    this.rabbitMqService.ack(context);
  }
}
