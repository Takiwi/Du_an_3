import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppLoggerModule } from '@packages/logging';
import { randomUUID } from 'node:crypto';
import { USER_PROFILE_REPOSITORY_TOKEN } from './domain/repositories/IUserProfile.repository';
import { UserProfileRepository } from './infrastructure/repositories/userProfile.repository';
import { GetProfileUseCase } from './application/useCases/getProfile/getProfile.usecase';
import { UpdateProfileUseCase } from './application/useCases/updateProfile/updateProfile.usecase';
import { CreateProfileUseCase } from './application/useCases/createProfile/createProfile.usecase';
import { UserController } from './presentation/controllers/user.controller';
import { PrismaService } from './infrastructure/database/prisma.service';
import { RedisService } from './infrastructure/database/redis.service';
import appConfig from './config/app.config';
import prismaDatabaseConfig from './config/prismaDatabase.config';
import redisDatabaseConfig from './config/redisDatabase.config';
import { ID_GENERATOR_TOKEN } from './application/ports/IdGenerator.port';
import { UserGRpcController } from './presentation/controllers/gRpc.controller';
import { DeleteProfileUseCase } from '@application/useCases/deleteProfile/deleteProfile.usecase';
import jwksConfig from './config/jwks.config';
import jwtConfig from './config/jwt.config';
import { UserExceptionFilter } from './presentation/filters/userExceptions.filter';
import { APP_FILTER } from '@nestjs/core/constants';
import { ClsModule } from '@packages/request-context';
import { RabbitMqController } from '@presentation/controllers/rabbitMq.controller';
import { PrismaUnitOfWork } from '@infrastructure/services/prismaUnitOfWork.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { TRANSACTION_ROLLBACK_ERROR } from '@application/ports/IUnitOfWork.port';
import { RabbitMqModule } from '@packages/messaging';
import rabbitConfig from './config/rabbit.config';
import { GENERATE_USERNAME } from '@application/ports/IGenerateUsername.port';
import { GenerateUsername } from '@infrastructure/services/generateUsername.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        appConfig,
        prismaDatabaseConfig,
        redisDatabaseConfig,
        jwksConfig,
        jwtConfig,
        rabbitConfig,
      ],
    }),
    AppLoggerModule.forRoot('user-service'),
    RabbitMqModule.register({ name: 'USER_SERVICE' }),
    ClsModule,
  ],
  controllers: [UserController, UserGRpcController, RabbitMqController],
  providers: [
    { provide: GENERATE_USERNAME, useClass: GenerateUsername },
    { provide: TRANSACTION_ROLLBACK_ERROR, useClass: PrismaUnitOfWork },
    {
      provide: USER_PROFILE_REPOSITORY_TOKEN,
      useClass: UserProfileRepository,
    },
    {
      provide: ID_GENERATOR_TOKEN,
      useValue: { generate: () => randomUUID() },
    },
    {
      provide: APP_FILTER,
      useClass: UserExceptionFilter,
    },
    RedisService,
    PrismaService,
    DeleteProfileUseCase,
    GetProfileUseCase,
    UpdateProfileUseCase,
    CreateProfileUseCase,
    PrismaTransaction,
  ],
  exports: [GetProfileUseCase],
})
export class AppModule {}
