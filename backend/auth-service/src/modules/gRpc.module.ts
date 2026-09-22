import { USER_FACADE_TOKEN } from '@application/ports/IUserFacade.port';
import { UserAppService } from '@infrastructure/services/userApp.service';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { PROTO_PACKAGES, PROTO_PATHS } from '@packages/grpc-contracts';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: 'USER_SERVICE',
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.GRPC,
          options: {
            package: PROTO_PACKAGES.USER,
            protoPath: PROTO_PATHS.USER,
            url: configService.getOrThrow<string>('gRpc.userServiceUrl'),
          },
        }),
      },
    ]),
  ],
  providers: [{ provide: USER_FACADE_TOKEN, useClass: UserAppService }],
  exports: [USER_FACADE_TOKEN],
})
export class GRpcModule {}
