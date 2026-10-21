import { CreateUploadUrlOutput, IS3 } from '@application/ports/IS3.port';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class S3Service implements IS3, OnModuleInit {
  private bucketName!: string;

  constructor(
    @Inject('S3_CLIENT') private readonly s3Client: S3Client,
    private readonly configService: ConfigService,
  ) {}

  async createUrl(
    objectKey: string,
    contentType: string,
  ): Promise<CreateUploadUrlOutput> {
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: objectKey,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(this.s3Client, command, {
      expiresIn: 900,
    });

    return {
      uploadUrl,
      objectKey,
      expiresIn: 900,
    };
  }

  onModuleInit() {
    this.bucketName = this.configService.getOrThrow<string>('s3.bucketName');
  }
}
