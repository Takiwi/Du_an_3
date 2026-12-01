import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsInt, Min } from 'class-validator';

export class WatchHistoryDto {
  @ApiProperty({
    example: 120,
    minimum: 0,
    description: 'Thời gian đã xem của tập phim (tính bằng giây)',
  })
  @Type(() => Number)
  @IsInt({ message: 'progressSeconds must be an integer' })
  @Min(0, { message: 'progressSeconds must be greater than or equal to 0' })
  progressSeconds: number;

  @ApiProperty({
    type: Date,
    example: '2026-11-27T15:00:00.000Z',
    description: 'Thời điểm xem gần nhất',
  })
  @Type(() => Date)
  @IsDate({ message: 'lastWatchAt must be a valid date' })
  lastWatchAt: Date;

  constructor(progressSeconds: number, lastWatchAt: Date) {
    this.progressSeconds = progressSeconds;
    this.lastWatchAt = lastWatchAt;
  }
}
