import { DynamicModule, Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ConfigService } from "@nestjs/config";
import * as amqp from "amqplib";
import { RabbitMqService } from "./rabbit.service";
import {
  GLOBAL_DLX_EXCHANGE,
  RetryTopologyConfig,
} from "../contracts/base.event";
import {
  buildRabbitmqUri,
  DEFAULT_RMQ_SOCKET_TIMEOUT_MS,
} from "./rabbit.utils";

interface RmqModuleOptions {
  name: string;
}

export const RMQ_PUBLISHER_CHANNEL = "RMQ_PUBLISHER_CHANNEL";
export const RMQ_RETRY_TOPOLOGY_READY = "RMQ_RETRY_TOPOLOGY_READY";

@Module({
  providers: [RabbitMqService],
  exports: [RabbitMqService],
})
export class RabbitMqModule {
  static register({ name }: RmqModuleOptions): DynamicModule {
    return {
      module: RabbitMqModule,
      imports: [
        ClientsModule.registerAsync([
          {
            name,
            useFactory: (configService: ConfigService) => {
              const rabbitmqUri = buildRabbitmqUri(configService);

              return {
                transport: Transport.RMQ,
                options: {
                  urls: [rabbitmqUri],
                  queue: `${name}_QUEUE`,
                  persistent: true,
                  queueOptions: {
                    durable: true,
                  },
                  socketOptions: {
                    timeout: DEFAULT_RMQ_SOCKET_TIMEOUT_MS,
                  },
                },
              };
            },
            inject: [ConfigService],
          },
        ]),
      ],
      exports: [ClientsModule],
    };
  }

  /**
   * Registers a RabbitMQ ConfirmChannel for services that only publish events.
   */
  static registerPublisher(): DynamicModule {
    return {
      module: RabbitMqModule,
      providers: [
        {
          provide: RMQ_PUBLISHER_CHANNEL,
          useFactory: async (
            configService: ConfigService,
          ): Promise<amqp.ConfirmChannel> => {
            const rabbitmqUri = buildRabbitmqUri(configService);
            const connection = await amqp.connect(rabbitmqUri, {
              timeout: DEFAULT_RMQ_SOCKET_TIMEOUT_MS,
            });
            return connection.createConfirmChannel();
          },
          inject: [ConfigService],
        },
      ],
      exports: [RMQ_PUBLISHER_CHANNEL],
    };
  }

  /**
   * Provisions main, tiered retry, and dead-letter queues bound to GLOBAL_DLX_EXCHANGE
   * for consumer services.
   */
  static registerRetryTopology(
    configs: RetryTopologyConfig | RetryTopologyConfig[],
  ): DynamicModule {
    const topologyList = Array.isArray(configs) ? configs : [configs];

    return {
      module: RabbitMqModule,
      providers: [
        RabbitMqService,
        {
          provide: RMQ_RETRY_TOPOLOGY_READY,
          useFactory: async (configService: ConfigService): Promise<boolean> => {
            const rabbitmqUri = buildRabbitmqUri(configService);
            const connection = await amqp.connect(rabbitmqUri, {
              timeout: DEFAULT_RMQ_SOCKET_TIMEOUT_MS,
            });
            const channel = await connection.createChannel();

            try {
              await channel.assertExchange(GLOBAL_DLX_EXCHANGE, "direct", {
                durable: true,
              });

              for (const config of topologyList) {
                await channel.assertQueue(config.mainQueue, {
                  durable: true,
                  arguments: {
                    "x-dead-letter-exchange": GLOBAL_DLX_EXCHANGE,
                    "x-dead-letter-routing-key": config.dlqQueue,
                  },
                });

                await Promise.all(
                  config.retryQueues.map(async ({ queue, delayMs }) => {
                    await channel.assertQueue(queue, {
                      durable: true,
                      arguments: {
                        "x-message-ttl": delayMs,
                        "x-dead-letter-exchange": "",
                        "x-dead-letter-routing-key": config.mainQueue,
                      },
                    });

                    await channel.bindQueue(queue, GLOBAL_DLX_EXCHANGE, queue);
                  }),
                );

                await channel.assertQueue(config.dlqQueue, { durable: true });
                await channel.bindQueue(
                  config.dlqQueue,
                  GLOBAL_DLX_EXCHANGE,
                  config.dlqQueue,
                );
              }

              return true;
            } finally {
              await channel.close();
              await connection.close();
            }
          },
          inject: [ConfigService],
        },
      ],
      exports: [RabbitMqService, RMQ_RETRY_TOPOLOGY_READY],
    };
  }
}
