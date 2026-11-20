import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsUUID, Max, Min } from 'class-validator';

export class RatingIncreaseDto {
  @ApiProperty({
    example: 'd8c2269a-6756-4299-8d76-d7a8d5f30839',
    description: 'ID của anime cần đánh giá',
  })
  @IsUUID('4', { message: 'This must be a UUID v4' })
  animeId: string;

  @ApiProperty({
    example: 8,
    minimum: 1,
    maximum: 10,
    description: 'Điểm đánh giá từ 1 đến 10',
  })
  @IsNumber({}, { message: 'Score must be a number' })
  @Min(1, { message: 'Score must be at least 1' })
  @Max(10, { message: 'Score must not exceed 10' })
  score: number;

  constructor(animeId: string, score: number) {
    this.animeId = animeId;
    this.score = score;
  }
}
