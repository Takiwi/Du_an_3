import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { UploadImageInput } from './uploadImage.contract';
import {
  type IMediaClient,
  MEDIA_CLIENT_TOKEN,
} from '@application/ports/IMediaClient.port';
import {
  type IUserProfileRepository,
  USER_PROFILE_REPOSITORY_TOKEN,
} from '@domain/repositories/IUserProfile.repository';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import { UserId } from '@domain/value-objects/userId.vo';

@Injectable()
export class UploadImageUseCase {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY_TOKEN)
    private readonly userProfileRepository: IUserProfileRepository,
    @Inject(MEDIA_CLIENT_TOKEN) private readonly mediaClient: IMediaClient,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(
    id: string,
    input: UploadImageInput,
  ): Promise<Result<string, AppError>> {
    // 1. check id and user
    const userId = UserId.create(id);

    if (userId.isErr()) return err(userId.error);

    const user = await this.userProfileRepository.findById(userId.value);

    if (!user) {
      return err(new AppError('USER_NOT_FOUND', `User ${id} is not found`));
    }

    // 2. get url from media service
    const response = await this.mediaClient.getUploadUrl(input);

    // 3. save object key
    await this.unitOfWork.runInTransaction(() =>
      this.userProfileRepository.insertAvatar(userId.value, response.objectKey),
    );

    return ok(response.url);
  }
}
