import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { CreateStreamUrlInput } from './stream.contract';
import {
  CreateStreamUrlOutput,
  type IS3,
  S3_TOKEN,
} from '@application/ports/IS3.port';
import { S3Service } from '@packages/s3';
import { ConfigService } from '@nestjs/config';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import { StreamErrorCode } from '../errors/stream.error';

@Injectable()
export class CreateStreamUrlUseCase implements OnModuleInit {
  private bucket!: string;

  constructor(
    @Inject(S3_TOKEN) private readonly s3: IS3,
    private readonly s3Service: S3Service,
    private readonly configService: ConfigService,
  ) {}

  async execute(
    input: CreateStreamUrlInput,
  ): Promise<Result<CreateStreamUrlOutput, AppError>> {
    // 1. check asset have on s3 service
    const objectKey = `hls/${input.videoMediaId}/master.m3u8`;

    const asset = await this.s3Service.isObjectExists(this.bucket, objectKey);

    if (!asset) {
      return err(
        new AppError(
          StreamErrorCode.OBJECT_NOT_FOUND,
          `Asset ${input.videoMediaId} is not found`,
        ),
      );
    }

    // 2. create url
    return ok(this.s3.createStreamUrl(input.videoMediaId));
  }

  onModuleInit() {
    this.bucket = this.configService.getOrThrow<string>('s3.bucketName');
  }
}
