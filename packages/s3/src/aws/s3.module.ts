import { DynamicModule, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { S3Client } from "@aws-sdk/client-s3";
import { S3_CLIENT } from "./s3.constants";
import { S3Service } from "./s3.service";

export { S3_CLIENT } from "./s3.constants";

@Module({})
export class S3Module {
  static register(): DynamicModule {
    return {
      module: S3Module,
      providers: [
        S3Service,
        {
          provide: S3_CLIENT,
          inject: [ConfigService],
          useFactory: (configService: ConfigService) => {
            return new S3Client({
              region: configService.getOrThrow<string>("s3.region"),
              forcePathStyle: true,
              credentials: {
                accessKeyId: configService.getOrThrow<string>("s3.accessKey"),
                secretAccessKey:
                  configService.getOrThrow<string>("s3.secretKey"),
              },
            });
          },
        },
      ],
      exports: [S3Service, S3_CLIENT],
    };
  }
}
