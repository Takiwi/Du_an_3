import { Inject, Injectable } from "@nestjs/common";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  PutObjectCommandInput,
  S3Client,
} from "@aws-sdk/client-s3";
import { Readable } from "node:stream";
import { S3_CLIENT } from "./s3.constants";
import {
  isS3NotFoundError,
  S3ErrorCode,
  S3ErrorMapper,
} from "../mapper/s3Error.mapper";
import { AppError } from "@packages/pattern";

@Injectable()
export class S3Service {
  constructor(@Inject(S3_CLIENT) private readonly s3: S3Client) {}

  async getObject(bucket: string, objectKey: string) {
    try {
      return await this.s3.send(
        new GetObjectCommand({
          Bucket: bucket,
          Key: objectKey,
        }),
      );
    } catch (error) {
      throw S3ErrorMapper(error, {
        operation: "getObject",
        bucket,
        objectKey,
      });
    }
  }

  async isObjectExists(bucket: string, objectKey: string): Promise<boolean> {
    try {
      await this.s3.send(
        new HeadObjectCommand({
          Bucket: bucket,
          Key: objectKey,
        }),
      );

      return true;
    } catch (error) {
      if (isS3NotFoundError(error)) {
        return false;
      }

      throw S3ErrorMapper(error, {
        operation: "isObjectExists",
        bucket,
        objectKey,
      });
    }
  }

  async createObject(
    bucket: string,
    objectKey: string,
    data: unknown,
    contentType?: string,
  ) {
    try {
      const { body, resolvedContentType } = this.serializeBody(
        data,
        contentType,
      );

      return await this.s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: objectKey,
          Body: body,
          ContentType: resolvedContentType,
        }),
      );
    } catch (error) {
      throw S3ErrorMapper(error, {
        operation: "createObject",
        bucket,
        objectKey,
      });
    }
  }

  async deleteObject(bucket: string, objectKey: string) {
    try {
      return await this.s3.send(
        new DeleteObjectCommand({
          Bucket: bucket,
          Key: objectKey,
        }),
      );
    } catch (error) {
      throw S3ErrorMapper(error, {
        operation: "deleteObject",
        bucket,
        objectKey,
      });
    }
  }

  private serializeBody(
    data: unknown,
    contentType?: string,
  ): {
    body: PutObjectCommandInput["Body"];
    resolvedContentType?: string;
  } {
    if (
      Buffer.isBuffer(data) ||
      data instanceof Uint8Array ||
      data instanceof Readable ||
      typeof data === "string"
    ) {
      return {
        body: data,
        resolvedContentType: contentType,
      };
    }

    if (data === undefined) {
      throw new AppError(
        S3ErrorCode.S3_INVALID_REQUEST,
        "Object body cannot be undefined",
        { source: "S3" },
      );
    }

    return {
      body: Buffer.from(JSON.stringify(data)),
      resolvedContentType: contentType ?? "application/json",
    };
  }
}
