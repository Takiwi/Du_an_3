import { Action, Resource } from '@generated/prisma/enums';
import { ApiProperty } from '@nestjs/swagger';

export class PermissionResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ enum: Action, example: Action.READ })
  action: string;

  @ApiProperty({ enum: Resource, example: Resource.ANIME_DATA })
  resource: string;

  constructor(id: string, action: string, resource: string) {
    this.id = id;
    this.action = action;
    this.resource = resource;
  }
}
