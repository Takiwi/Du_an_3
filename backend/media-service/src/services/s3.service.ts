import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class S3Service implements OnModuleInit {
  private bucketName!: string;

  constructor(
    @Inject('S3_CLIENT') private readonly s3Client: S3Client,
    private readonly configService: ConfigService,
  ) {}
  onModuleInit() {
    this.bucketName = this.configService.getOrThrow<string>('s3.bucketName');
  }

  async upload(key: string) {
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      Body: '',
      ContentType: 'image/jpeg',
    });

    await this.s3Client.send(command);
  }
}
