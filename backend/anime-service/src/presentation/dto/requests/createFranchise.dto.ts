import { FranchiseUseCaseInput } from '@application/usecase/franchise/franchise.contract';
import { IsArray, IsString, ValidateIf } from 'class-validator';

export class CreateFranchiseDto implements FranchiseUseCaseInput {
  @IsString({ message: 'This must be a string' })
  name: string;

  @ValidateIf((_, value) => value !== null)
  @IsString({ message: 'This must be a string' })
  description: string | null;

  @IsArray({ each: true })
  @IsString({ each: true, message: 'Each anime id must be a string' })
  anime: string[];

  constructor(name: string, description: string | null, anime: string[]) {
    this.name = name;
    this.description = description;
    this.anime = anime;
  }
}
