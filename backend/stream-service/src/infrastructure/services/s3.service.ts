import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { pipeline } from 'stream/promises';
import { mkdir } from 'fs/promises';
import { createWriteStream } from 'fs';
import path from 'path';
import { AppError } from '@packages/pattern';
import { CreateStreamUrlOutput, IS3 } from '@application/ports/IS3.port';
import { err, ok, Result } from 'neverthrow';
import { ConfigService } from '@nestjs/config';
import { createReadStream } from 'node:fs';
import { readdir } from 'node:fs/promises';
import pLimit from 'p-limit';
import { getVideoId } from '@infrastructure/helpers/getVideoId.helper';
import { InfrastructureErrorCode } from '@infrastructure/errors/infrastructure.error';
import { getSignedUrl } from '@aws-sdk/cloudfront-signer';

const TYPES: Record<string, string> = {
  '.m3u8': 'application/vnd.apple.mpegurl',
  '.ts': 'video/mp2t',
};

@Injectable()
export class S3Service implements IS3, OnModuleInit {
  private bucketName!: string;
  private CDN!: string;
  private KEY_PAIR_ID!: string;
  private PRIVATE_KEY!: string;
  private RESOLUTION_DIRECTORIES_NAME = ['v0', 'v1', 'v2'];

  constructor(
    @Inject('S3_CLIENT') private readonly s3: S3Client,
    private readonly configService: ConfigService,
  ) {}

  createStreamUrl(
    mediaAssetId: string,
    ttlSeconds: number = 3 * 3600,
  ): CreateStreamUrlOutput {
    const expires = Math.floor(Date.now() / 1000) + ttlSeconds;
    const baseUrl = this.CDN.startsWith('http') ? this.CDN : `https://${this.CDN}`;
    const manifestUrl = `${baseUrl}/hls/${mediaAssetId}/master.m3u8`;

    const policy = JSON.stringify({
      Statement: [
        {
          Resource: `${baseUrl}/hls/${mediaAssetId}/*`,
          Condition: { DateLessThan: { 'AWS:EpochTime': expires } },
        },
      ],
    });

    const signed = getSignedUrl({
      url: manifestUrl,
      keyPairId: this.KEY_PAIR_ID,
      privateKey: this.PRIVATE_KEY,
      policy,
    });

    const params = new URL(signed).searchParams;

    return {
      manifestUrl,
      signedParams: {
        policy: params.get('Policy')!,
        signature: params.get('Signature')!,
        keyPairId: params.get('Key-Pair-Id')!,
      },
      expiresAt: expires * 1000,
    };
  }

  async uploadFile(objectKey: string, filePath: string) {
    const ext = path.extname(filePath);

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: objectKey,
      Body: createReadStream(filePath),
      ContentType: TYPES[ext] ?? 'application/octet-stream',
      CacheControl:
        ext === '.m3u8'
          ? 'public, max-age=60'
          : 'public, max-age=31536000, immutable',
    });

    await this.s3.send(command);
  }

  async uploadHls(objectKey: string): Promise<Result<void, AppError>> {
    const videoId = getVideoId(objectKey);

    if (videoId.isErr()) {
      return err(videoId.error);
    }

    try {
      const dir = path.join(__dirname, '../../media/hls/', videoId.value);

      // 1. upload segment files and playlist.m3u8 files for different resolutions
      const folders = (await readdir(dir, { withFileTypes: true })).filter(
        (dirent) =>
          dirent.isDirectory() &&
          this.RESOLUTION_DIRECTORIES_NAME.includes(dirent.name),
      );

      if (folders.length === 0) {
        return err(
          new AppError(
            InfrastructureErrorCode.NOT_FOUND_MEDIA_ASSET,
            'Video resolution folder not found',
          ),
        );
      }

      // 2. get file master.m3u8
      const files = (await readdir(dir, { withFileTypes: true })).filter(
        (dirent) => dirent.isFile() && dirent.name === 'master.m3u8',
      );

      if (files.length === 0) {
        return err(
          new AppError(
            InfrastructureErrorCode.NOT_FOUND_MASTER_FILE,
            'Master.m3u8 not found',
          ),
        );
      }

      for (const folder of folders) {
        const files = await readdir(
          path.resolve(folder.parentPath, folder.name),
        );

        const segments = files.filter((f) => f.endsWith('.ts'));
        const playlists = files.filter((f) => f.endsWith('.m3u8'));

        if (segments.length === 0) {
          return err(
            new AppError(
              InfrastructureErrorCode.NOT_FOUND_SEGMENT,
              'Segment files not found',
            ),
          );
        }

        if (playlists.length === 0) {
          return err(
            new AppError(
              InfrastructureErrorCode.NOT_FOUND_PLAYLIST,
              'Playlist files not found',
            ),
          );
        }

        const limit = pLimit(10);
        const s3Prefix = `hls/${videoId.value}/${folder.name}`;

        // 1. upload segments
        await Promise.all(
          segments.map((f) =>
            limit(() =>
              this.uploadFile(
                `${s3Prefix}/${f}`,
                path.join(dir, folder.name, f),
              ),
            ),
          ),
        );

        // 2. upload playlist
        await Promise.all(
          playlists.map((f) =>
            this.uploadFile(`${s3Prefix}/${f}`, path.join(dir, folder.name, f)),
          ),
        );
      }

      // 3. upload master file
      const s3Prefix = `hls/${videoId.value}`;
      await Promise.all(
        files.map((f) =>
          this.uploadFile(`${s3Prefix}/${f.name}`, path.join(dir, f.name)),
        ),
      );

      return ok();
    } catch (error) {
      return err(
        new AppError(
          InfrastructureErrorCode.UPLOAD_FAILED,
          error instanceof Error ? error.message : String(error),
        ),
      );
    }
  }

  async downloadFileFromS3(objectKey: string): Promise<Result<void, AppError>> {
    const videoId = getVideoId(objectKey);

    if (videoId.isErr()) {
      return err(videoId.error);
    }

    try {
      const response = await this.s3.send(
        new GetObjectCommand({ Key: objectKey, Bucket: this.bucketName }),
      );

      if (!response.Body) {
        return err(
          new AppError(
            InfrastructureErrorCode.DOWNLOAD_FAILED,
            'S3 object response has no body',
          ),
        );
      }

      const videoDir = path.join(
        __dirname,
        '../../media/videos/',
        videoId.value,
      );
      await mkdir(videoDir, { recursive: true });

      await pipeline(
        response.Body as NodeJS.ReadableStream,
        createWriteStream(path.join(videoDir, 'origin.mp4')),
      );
      console.log('[S3] 5. Download completed');

      return ok();
    } catch (error) {
      return err(
        new AppError(
          InfrastructureErrorCode.DOWNLOAD_FAILED,
          error instanceof Error ? error.message : String(error),
        ),
      );
    }
  }

  onModuleInit() {
    this.bucketName = this.configService.getOrThrow<string>('s3.bucketName');

    this.CDN = this.configService.getOrThrow<string>('s3.cloudfrontDomain');

    this.KEY_PAIR_ID =
      this.configService.getOrThrow<string>('s3.cloudfrontKeyId');

    this.PRIVATE_KEY = Buffer.from(
      this.configService.getOrThrow<string>('s3.cloudfrontPrivateKey'),
      'base64',
    ).toString('utf-8');
  }
}
