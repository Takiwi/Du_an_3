import {
  GetUploadUrlRequest,
  GetUploadUrlResponse,
  IMediaClient,
} from '@application/ports/IMediaClient.port';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { type ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable, timeout } from 'rxjs';

interface MediaGrpc {
  getUploadUrl(req: GetUploadUrlRequest): Observable<GetUploadUrlResponse>;
}

@Injectable()
export class MediaClient implements OnModuleInit, IMediaClient {
  private media!: MediaGrpc;

  constructor(
    @Inject('MEDIA_GRPC_CLIENT') private readonly client: ClientGrpc,
  ) {}

  onModuleInit() {
    this.media = this.client.getService<MediaGrpc>('MediaService');
  }

  getUploadUrl(req: GetUploadUrlRequest): Promise<GetUploadUrlResponse> {
    return firstValueFrom(this.media.getUploadUrl(req).pipe(timeout(3000)));
  }
}
