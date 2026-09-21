import { CreateAnimeRelationInput } from '@application/usecase/animeRelation/animeRelation.contract';
import { RelationType } from '@generated/prisma/enums';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';

export class RelationAnimeDto implements CreateAnimeRelationInput {
  @ApiProperty({ example: '12bn213-...' })
  @IsString({ message: 'This is must be string' })
  fromAnimeId: string;

  @ApiProperty({ example: '12bn213-...' })
  @IsString({ message: 'This is must be string' })
  toAnimeId: string;

  @ApiProperty({ example: 'SPIN_OFF' })
  @IsEnum(RelationType, {
    message: `Relationship type must be one of the valid values (${Object.values(RelationType).join(', ')})`,
  })
  @IsString({ message: 'This is must be string' })
  relationType: RelationType;

  constructor(
    fromAnimeId: string,
    toAnimeId: string,
    relationType: RelationType,
  ) {
    this.fromAnimeId = fromAnimeId;
    this.toAnimeId = toAnimeId;
    this.relationType = relationType;
  }
}
