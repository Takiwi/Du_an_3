import { DynamicModule, Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";

@Module({})
export class GRpcModule {
  static register(
    name: string,
    packageName: string,
    protoPath: string,
    url: string,
  ): DynamicModule {
    return {
      module: GRpcModule,
      imports: [
        ClientsModule.register([
          {
            name,
            transport: Transport.GRPC,
            options: {
              package: packageName,
              protoPath: protoPath,
              url,
            },
          },
        ]),
      ],
      exports: [ClientsModule],
    };
  }
}
