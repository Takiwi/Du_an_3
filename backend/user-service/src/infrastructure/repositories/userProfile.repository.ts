import { Injectable } from '@nestjs/common';
import { IUserProfileRepository } from '@domain/repositories/IUserProfile.repository';
import { UserId } from '@domain/value-objects/userId.vo';
import { PrismaService } from '../database/prisma.service';
import { Username } from '@domain/value-objects/username.vo';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { UserProfile } from '@domain/entities/userProfile/userProfile.entity';

@Injectable()
export class UserProfileRepository implements IUserProfileRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async insertAvatar(userId: UserId, avatar: string): Promise<void> {
    await this.client.user.update({
      where: { id: userId.toString() },
      data: {
        avatar,
      },
    });
  }

  async findByEmail(email: string): Promise<UserProfile | null> {
    const result = await this.client.user.findUnique({
      where: {
        email,
      },
    });

    return result ? UserProfile.reconstitute(result) : null;
  }

  async deleteProfile(userId: UserId): Promise<void> {
    await this.client.user.delete({
      where: {
        id: userId.toString(),
      },
    });
  }

  async findManyByIds(ids: string[]): Promise<UserProfile[]> {
    if (ids.length === 0) return [];

    const users = await this.client.user.findMany({
      where: {
        id: { in: ids },
      },
    });

    return users.map((user) => UserProfile.reconstitute(user));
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

  async updateUsernameById(userProfile: UserProfile): Promise<UserProfile> {
    const result = await this.client.user.update({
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

    return UserProfile.reconstitute(result);
  }

  async insertProfile(profile: UserProfile): Promise<void> {
    await this.client.user.create({
      data: {
        id: profile.getId().toString(),
        username: profile.getUsername().toString(),
        displayName: profile.getUsername().toString(),
        email: profile.getEmail(),
        lastUsernameChangedAt: profile.getUsername().getLastUsernameChangedAt(),
        avatar: profile.getAvatar(),
        bio: profile.getBio()?.getValue() ?? null,
      },
    });
  }

  async updateUserProfile(userProfile: UserProfile): Promise<UserProfile> {
    const result = await this.client.user.update({
      where: {
        id: userProfile.getId().toString(),
      },
      data: {
        username: userProfile.getUsername().toString(),
        lastUsernameChangedAt: userProfile
          .getUsername()
          .getLastUsernameChangedAt(),
        avatar: userProfile.getAvatar(),
        bio: userProfile.getBio()?.getValue() ?? null,
      },
    });

    return UserProfile.reconstitute(result);
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prismaService);
  }
}
