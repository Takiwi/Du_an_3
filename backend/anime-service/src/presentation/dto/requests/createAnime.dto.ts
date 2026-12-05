import { CreateAnimeInput } from '@application/usecase/anime/anime.contract';
import {
  ArrayUnique,
  IsBoolean,
  IsDate,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAnimeDto implements CreateAnimeInput {
  @ApiProperty({ example: 'Waifu number one' })
  @IsString({ message: 'This field must be a string' })
  @MinLength(2, { message: 'The title must have at least 2 characters' })
  title: string;

  @ApiProperty({ type: [String], example: ['author 1', 'author 2'] })
  @ArrayUnique({ message: 'This is must be an array' })
  @IsString({ each: true })
  author: string[];

  @ApiProperty({ type: [String], example: ['author 1', 'author 2'] })
  @ArrayUnique({ message: 'This is must be an array' })
  @IsString({ each: true })
  studio: string[];

  @ApiProperty({ example: 'Spring' })
  @IsString({ message: 'This field must be a string' })
  @MinLength(3, { message: 'The title must have at least 3 characters' })
  season: string;

  @ApiProperty({ example: 'MOVIE' })
  @IsString({ message: 'This field must be a string' })
  type: string;

  @ApiProperty({ example: 'COMING_SOON' })
  @IsString({ message: 'This field must be a string' })
  status: string;

  @ApiProperty({ example: 100 })
  @IsNumber({ allowInfinity: false, allowNaN: false })
  @Min(0, { message: 'This field must be a string' })
  views: number;

  @ApiProperty({ example: '7.6' })
  @IsNumber()
  @Min(0)
  @Max(10)
  rating: number;

  @ApiProperty({ type: [String], example: ['nestjs', 'typescript'] })
  @ArrayUnique({ message: 'This is must be an array' })
  @IsString({ each: true })
  categories: string[];

  @ApiProperty({
    type: Date,
    nullable: true,
    example: '2026-12-31T23:59:59.000Z',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  releaseDate: Date | null;

  @ApiProperty({ example: 'True' })
  @IsBoolean({ message: 'This is must be a boolean' })
  isPublished: boolean;

  @ApiProperty({ example: 'Anime 1 ...' })
  @IsOptional()
  @IsString({ message: 'This is must be a string' })
  description: string | null;

  @ApiProperty({ example: `Franchise anime ...` })
  @IsOptional()
  @IsString({ message: 'This is must be a string' })
  franchiseName: string | null;

  @ApiProperty({ example: `This anime is too PEAK ...` })
  @IsOptional()
  @IsString({ message: 'This is must be a string' })
  franchiseDescription: string | null;

  @ApiPropertyOptional({
    type: Number,
    nullable: true,
    minimum: 1,
    example: 24,
    description: 'Tổng số tập dự kiến của bộ anime',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'totalEpisodes must be an integer' })
  @Min(1, { message: 'totalEpisodes must be greater than 0' })
  totalEpisodes: number | null;

  constructor(
    title: string,
    author: string[],
    studio: string[],
    season: string,
    type: string,
    status: string,
    views: number,
    rating: number,
    categories: string[],
    releaseDate: Date | null,
    isPublished: boolean,
    description: string | null,
    franchiseName: string | null,
    franchiseDescription: string | null,
    totalEpisodes: number | null,
  ) {
    this.title = title;
    this.author = author;
    this.studio = studio;
    this.season = season;
    this.type = type;
    this.status = status;
    this.views = views;
    this.rating = rating;
    this.categories = categories;
    this.releaseDate = releaseDate;
    this.isPublished = isPublished;
    this.description = description;
    this.franchiseName = franchiseName;
    this.franchiseDescription = franchiseDescription;
    this.totalEpisodes = totalEpisodes;
  }
}
