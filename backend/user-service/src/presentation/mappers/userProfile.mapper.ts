import { UserProfile } from '@domain/entities/userProfile/userProfile.entity';
import { UserProfileResponseDto } from '../dto/responses/userProfileResponse.dto';

export class UserProfileMapper {
  static toResponseDto(profile: UserProfile): UserProfileResponseDto {
    return {
      id: profile.getId().toString(),
      email: profile.getEmail(),
      username: profile.getUsername().toString(),
      status: profile.getStatus().getUserStatus(),
      avatar: profile.getAvatar(),
    };
  }
}
