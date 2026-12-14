import { CreateProfileUseCase } from '@application/useCases/profile/createProfile.usecase';
import { DeleteProfileUseCase } from '@application/useCases/profile/deleteProfile.usecase';
import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import {
  AUTH_SERVICE_EVENT,
  createdAccountEvent,
  deletedAccountEvent,
  RabbitMqService,
  USER_AUTH_TOPOLOGY,
} from '@packages/messaging';

@Controller()
export class AccountEventController {
  constructor(
    private readonly rabbitMqService: RabbitMqService,
    private readonly createProfileUseCase: CreateProfileUseCase,
    private readonly deleteProfileUseCase: DeleteProfileUseCase,
  ) {}

  @EventPattern(AUTH_SERVICE_EVENT.ACCOUNT_CREATED)
  async createdAccount(@Payload() data: unknown, @Ctx() context: RmqContext) {
    const decode = createdAccountEvent.safeParse(data);

    if (decode.error) {
      this.rabbitMqService.sendToDlq(
        context,
        USER_AUTH_TOPOLOGY.dlqQueue,
        'Invalid ACCOUNT_CREATED payload',
      );
      return;
    }

    try {
      const result = await this.rabbitMqService.runWithTimeout(
        () => this.createProfileUseCase.execute(decode.data.data),
        undefined,
        AUTH_SERVICE_EVENT.ACCOUNT_CREATED,
      );

      if (result.isErr()) throw result.error;

      this.rabbitMqService.ack(context);
    } catch (error) {
      this.rabbitMqService.handleRetryOrDlq(context, USER_AUTH_TOPOLOGY, error);
    }
  }

  @EventPattern(AUTH_SERVICE_EVENT.ACCOUNT_DELETED)
  async deleteAccount(@Payload() data: unknown, @Ctx() context: RmqContext) {
    const decode = deletedAccountEvent.safeParse(data);

    if (decode.error) {
      this.rabbitMqService.sendToDlq(
        context,
        USER_AUTH_TOPOLOGY.dlqQueue,
        'Invalid ACCOUNT_DELETED payload',
      );
      return;
    }

    try {
      const result = await this.rabbitMqService.runWithTimeout(
        () => this.deleteProfileUseCase.execute(decode.data.data.id),
        undefined,
        AUTH_SERVICE_EVENT.ACCOUNT_DELETED,
      );

      if (result.isErr()) throw result.error;

      this.rabbitMqService.ack(context);
    } catch (error) {
      this.rabbitMqService.handleRetryOrDlq(context, USER_AUTH_TOPOLOGY, error);
    }
  }
}
