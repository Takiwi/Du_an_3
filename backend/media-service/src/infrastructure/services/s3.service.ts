import { CreateUploadUrlOutput, IS3 } from '@application/ports/IS3.port';
import {
  CopyObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import { InfrastructureErrorCode } from '../errors/infrastructure.error';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class S3Service implements IS3, OnModuleInit {
  private bucketName!: string;

  constructor(
    @Inject('S3_CLIENT') private readonly s3: S3Client,
    private readonly configService: ConfigService,
  ) {}

  async createUploadImageUrl(
    objectKey: string,
    contentType: string,
  ): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: objectKey,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(this.s3, command, {
      expiresIn: 300,
    });

    return uploadUrl;
  }

  async updateContentType(
    objectKey: string,
    contentType: string,
  ): Promise<void> {
    await this.s3.send(
      new CopyObjectCommand({
        Bucket: this.bucketName,
        CopySource: `${this.bucketName}/${objectKey}`,
        Key: objectKey,
        ContentType: contentType,
        MetadataDirective: 'REPLACE',
      }),
    );
  }

  async getObjectSize(objectKey: string): Promise<number> {
    const request = await this.s3.send(
      new HeadObjectCommand({ Bucket: this.bucketName, Key: objectKey }),
    );

    return request.ContentLength ?? 0;
  }

  async deleteObject(objectKey: string): Promise<void> {
    await this.s3.send(
      new DeleteObjectCommand({ Key: objectKey, Bucket: this.bucketName }),
    );
  }

  async getBufferObjectKey(
    objectKey: string,
  ): Promise<Result<Buffer, AppError>> {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: objectKey,
      Range: 'bytes=0-4100',
    });

    const request = await this.s3.send(command);

    if (!request.Body) {
      return err(
        new AppError(
          InfrastructureErrorCode.OBJECT_NOT_FOUND,
          `Object (${objectKey}) is not found`,
        ),
      );
    }

    return ok(Buffer.from(await request.Body.transformToByteArray()));
  }

  async createUploadVideoUrl(
    objectKey: string,
    mimeType: string,
  ): Promise<CreateUploadUrlOutput> {
    const presignedPost = await createPresignedPost(this.s3, {
      Bucket: this.bucketName,
      Key: objectKey,
      Fields: { 'Content-Type': mimeType },
      Conditions: [
        ['content-length-range', 1, 500 * 1024 * 1024],
        ['eq', '$Content-Type', mimeType],
      ],
      Expires: 900,
    });

    return {
      uploadUrl: presignedPost.url,
      fields: presignedPost.fields,
      objectKey,
      expiresIn: 900,
    };
  }

  onModuleInit() {
    this.bucketName = this.configService.getOrThrow<string>('s3.bucketName');
  }
}
