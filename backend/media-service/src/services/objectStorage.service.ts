import {
  CreateBucketCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class ObjectStorageService implements OnModuleInit {
  private readonly animeBucket: string = 'anime-bucket';
  private readonly client: S3Client;

  constructor(private readonly configService: ConfigService) {
    this.client = new S3Client({
      endpoint: this.configService.getOrThrow<string>('s3.url'),
      region: this.configService.getOrThrow<string>('s3.region'),
      credentials: {
        accessKeyId: this.configService.getOrThrow<string>('s3.accessKey'),
        secretAccessKey: this.configService.getOrThrow<string>('s3.secretKey'),
      },
      forcePathStyle: true,
    });
  }

  async createUploadUrl(key: string) {
    const command = new PutObjectCommand({
      Bucket: this.animeBucket,
      Key: key,
      ContentType: 'video/mp4',
    });

    const url = await getSignedUrl(this.client, command, {
      expiresIn: 60 * 15,
    });

    return url;
  }

  async upload(key: string, body: Buffer, contentType: string) {
    await this.client.send(
      new PutObjectCommand({
        Bucket: 'anime-media',
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );
  }

  async delete(key: string) {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: 'anime-media', Key: key }),
    );
  }

  async onModuleInit() {
    try {
      await this.client.send(
        new HeadBucketCommand({ Bucket: this.animeBucket }),
      );

      console.log(`Bucket "${this.animeBucket}" already exists`);
    } catch {
      await this.client.send(
        new CreateBucketCommand({ Bucket: this.animeBucket }),
      );

      console.log(`Bucket "${this.animeBucket}" created`);
    }
  }
}
