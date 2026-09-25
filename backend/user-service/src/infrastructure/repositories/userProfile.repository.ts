import { Injectable } from '@nestjs/common';
import { IUserProfileRepository } from '@domain/repositories/IUserProfile.repository';
import { UserProfile } from '@domain/entities/userProfile.entity';
import { UserId } from '@domain/value-objects/userId.vo';
import { PrismaService } from '../database/prisma.service';
import { asyncHandlerPrismaError } from '../helpers/asyncHandlerPrismaError.helper';
import { Username } from '@domain/value-objects/username.vo';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';

@Injectable()
export class UserProfileRepository implements IUserProfileRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async findByEmail(email: string): Promise<UserProfile | null> {
    const result = await this.client.user.findUnique({
      where: {
        email,
      },
    });

    return result ? UserProfile.reconstitute(result) : null;
  }

  async deleteProfile(userId: UserId): Promise<Result<void, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      await this.client.user.delete({
        where: {
          id: userId.toString(),
        },
      });
    });
  }

  async findById(id: UserId): Promise<UserProfile | null> {
    const user = await this.client.user.findUnique({
      where: {
        id: id.toString(),
      },
    });

    return user ? UserProfile.reconstitute(user) : null;
  }

  async findByUsername(username: Username): Promise<UserProfile | null> {
    const user = await this.client.user.findUnique({
      where: {
        username: username.toString(),
      },
    });

    return user ? UserProfile.reconstitute(user) : null;
  }

  async existsByUsername(username: Username): Promise<boolean> {
    const user = await this.client.user.findUnique({
      where: {
        username: username.toString(),
      },
      select: { id: true },
    });

    return !!user;
  }

  async updateUsernameById(
    userProfile: UserProfile,
  ): Promise<Result<UserProfile, AppError>> {
    const result = await asyncHandlerPrismaError(async () => {
      return await this.client.user.update({
        where: {
          id: userProfile.getId().toString(),
        },
        data: {
          username: userProfile.getUsername().toString(),
          lastUsernameChangedAt: userProfile
            .getUsername()
            .getLastUsernameChangedAt(),
        },
      });
    });

    return result.isOk()
      ? ok(UserProfile.reconstitute(result.value))
      : err(result.error);
  }

  async insertProfile(profile: UserProfile): Promise<Result<void, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      await this.client.user.upsert({
        where: { id: profile.getId().toString() },
        update: {
          username: profile.getUsername().toString(),
          lastUsernameChangedAt: profile
            .getUsername()
            .getLastUsernameChangedAt(),
        },
        create: {
          id: profile.getId().toString(),
          email: profile.getEmail(),
          username: profile.getUsername().toString(),
          status: profile.getStatus().getUserStatus(),
        },
      });
    });
  }
  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prismaService);
  }
}
