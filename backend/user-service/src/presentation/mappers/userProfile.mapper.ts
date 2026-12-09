import { UserProfile } from '@domain/entities/userProfile/userProfile.entity';
import { UserProfileResponseDto } from '../dto/responses/userProfileResponse.dto';

export class UserProfileMapper {
  static toResponseDto(profile: UserProfile): UserProfileResponseDto {
    return {
      id: profile.getId().toString(),
      email: profile.getEmail(),
      username: profile.getUsername().toString(),
      avatar: profile.getAvatar(),
      bio: profile.getBio()?.getValue() ?? null,
      createdAt: profile.getCreatedAt(),
    };
  }
}
