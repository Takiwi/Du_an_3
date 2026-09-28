import { DynamicModule, Global, ModuleMetadata, Module } from "@nestjs/common";
import { type ILogger, LOGGER_TOKEN } from "@packages/logging";
import { RabbitmqOptions } from "./rabbitmq.types";
import { RabbitmqClient } from "./rabbitmq.client";

export const RABBITMQ_OPTIONS = Symbol("RABBITMQ_OPTIONS");

export interface RabbitmqAsyncOptions extends Pick<ModuleMetadata, "imports"> {
  inject?: any[];
  useFactory: (...args: any[]) => Promise<RabbitmqOptions> | RabbitmqOptions;
}

// create instance
const clientProvider = {
  provide: RabbitmqClient,
  inject: [RABBITMQ_OPTIONS, LOGGER_TOKEN],
  useFactory: async (options: RabbitmqOptions, logger: ILogger) => {
    const client = new RabbitmqClient(options, logger);

    await client.connect();
    return client;
  },
};

@Global()
@Module({})
export class RabbitModule {
  static forRoot(options: RabbitmqOptions): DynamicModule {
    return {
      module: RabbitModule,
      providers: [
        { provide: RABBITMQ_OPTIONS, useValue: options },
        clientProvider,
      ],
      exports: [RabbitmqClient],
    };
  }

  static forRootAsync(options: RabbitmqAsyncOptions): DynamicModule {
    return {
      module: RabbitModule,
      imports: options.imports ?? [],
      providers: [
        {
          provide: RABBITMQ_OPTIONS,
          inject: options.inject ?? [],
          useFactory: options.useFactory,
        },
        clientProvider,
      ],
      exports: [RabbitmqClient],
    };
  }
}
