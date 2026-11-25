import { IMediaClient } from '@application/ports/IMediaClient.port';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { type ClientGrpc } from '@nestjs/microservices';
import {
  CreateUploadUrlRequest,
  CreateUploadUrlResponse,
  decodeAppError,
  MediaServiceClient,
} from '@packages/grpc';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { AppError } from '@packages/pattern';
import { firstValueFrom, timeout } from 'rxjs';
import {
  mapMediaGrpcErrorToAppError,
  mapMediaReasonToUserErrorCode,
} from '../mappers/mediaError.mapper';

@Injectable()
export class MediaClient implements OnModuleInit, IMediaClient {
  private media!: MediaServiceClient;

  constructor(
    @Inject('MEDIA_GRPC_CLIENT') private readonly client: ClientGrpc,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  onModuleInit() {
    this.media = this.client.getService<MediaServiceClient>('MediaService');
  }

  getUploadUrl(req: CreateUploadUrlRequest): Promise<CreateUploadUrlResponse> {
    return firstValueFrom(
      this.media.createUploadUrl(req).pipe(timeout(3000)),
    ).catch((error: unknown) => {
      const gRpcError = decodeAppError(error);

      if (!gRpcError) {
        throw mapMediaGrpcErrorToAppError(error);
      }

      this.logger.error(gRpcError.message);

      throw new AppError(
        mapMediaReasonToUserErrorCode(gRpcError.reason),
        gRpcError.message,
      );
    });
  }
}
