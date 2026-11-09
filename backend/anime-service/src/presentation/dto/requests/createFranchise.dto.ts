import { FranchiseUseCaseInput } from '@application/usecase/franchise/franchise.contract';
import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString } from 'class-validator';

export class CreateFranchiseDto implements FranchiseUseCaseInput {
  @ApiProperty({ example: 'Fate Series', description: 'Franchise name' })
  @IsString({ message: 'This must be a string' })
  name: string;

  @ApiProperty({
    example: 'A franchise about holy grail wars',
    nullable: true,
    description: 'Description of the franchise',
  })
  @IsOptional()
  @IsString({ message: 'This must be a string' })
  description: string | null;

  @ApiProperty({
    type: [String],
    example: ['123e4567-e89b-12d3-a456-426614174000'],
    description: 'List of anime UUIDs in the franchise',
  })
  @IsArray({ each: true })
  @IsString({ each: true, message: 'Each anime id must be a string' })
  anime: string[];

  constructor(name: string, description: string | null, anime: string[]) {
    this.name = name;
    this.description = description;
    this.anime = anime;
  }
}
