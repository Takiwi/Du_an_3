import { DynamicModule, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { S3Client } from "@aws-sdk/client-s3";

interface S3Config {
  name: string;
}

@Module({})
export class S3Module {
  static register({ name }: S3Config): DynamicModule {
    return {
      module: S3Module,
      providers: [
        {
          provide: name,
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
      exports: [name],
    };
  }
}
