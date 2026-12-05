import { IUserClient, UserSnapshot } from '@application/ports/IUserClient.port';
import {
  type IUserProfileRepository,
  USER_PROFILE_REPOSITORY,
} from '@domain/repositories/IUserProfile.repository';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class UserClient implements IUserClient {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY)
    private readonly userProfileRepository: IUserProfileRepository,
  ) {}

  async findManyByIds(userIds: string[]): Promise<UserSnapshot[]> {
    return await this.userProfileRepository.findManyByIds(userIds);
  }
}
