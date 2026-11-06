import { CreateProfileUseCase } from '@application/useCases/createProfile/createProfile.usecase';
import { DeleteProfileUseCase } from '@application/useCases/deleteProfile/deleteProfile.usecase';
import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import {
  ACCOUNT_SERVICE_EVENT,
  createdAccountEvent,
  deletedAccountEvent,
  RabbitMqService,
} from '@packages/messaging';

@Controller()
export class RabbitMqController {
  constructor(
    private readonly rabbitMqService: RabbitMqService,
    private readonly createProfileUseCase: CreateProfileUseCase,
    private readonly deleteProfileUseCase: DeleteProfileUseCase,
  ) {}

  @EventPattern(ACCOUNT_SERVICE_EVENT.ACCOUNT_CREATED)
  async createdAccount(@Payload() data: unknown, @Ctx() context: RmqContext) {
    const decode = createdAccountEvent.safeParse(data);

    if (decode.error) {
      this.rabbitMqService.nack(context);
      return;
    }

    try {
      const result = await this.createProfileUseCase.execute(decode.data.data);

      if (result.isErr()) throw result.error;

      this.rabbitMqService.ack(context);
    } catch (error) {
      this.rabbitMqService.nack(context);
      throw error;
    }
  }

  @EventPattern(ACCOUNT_SERVICE_EVENT.ACCOUNT_DELETED)
  async deleteAccount(@Payload() data: unknown, @Ctx() context: RmqContext) {
    const decode = deletedAccountEvent.safeParse(data);

    if (decode.error) {
      this.rabbitMqService.nack(context);
      return;
    }

    try {
      const result = await this.deleteProfileUseCase.execute(
        decode.data.data.id,
      );

      if (result.isErr()) throw result.error;

      this.rabbitMqService.ack(context);
    } catch (error) {
      this.rabbitMqService.nack(context);
      throw error;
    }
  }
}
