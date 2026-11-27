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
  @IsInt({ message: 'processSeconds must be an integer' })
  @Min(0, { message: 'processSeconds must be greater than or equal to 0' })
  processSeconds: number;

  @ApiProperty({
    example: 1440,
    minimum: 0,
    description: 'Tổng thời lượng của tập phim (tính bằng giây)',
  })
  @Type(() => Number)
  @IsInt({ message: 'durationSeconds must be an integer' })
  @Min(0, { message: 'durationSeconds must be greater than or equal to 0' })
  durationSeconds: number;

  @ApiProperty({
    type: Date,
    example: '2026-11-27T15:00:00.000Z',
    description: 'Thời điểm xem gần nhất',
  })
  @Type(() => Date)
  @IsDate({ message: 'lastWatchAt must be a valid date' })
  lastWatchAt: Date;

  constructor(
    processSeconds: number,
    durationSeconds: number,
    lastWatchAt: Date,
  ) {
    this.durationSeconds = durationSeconds;
    this.processSeconds = processSeconds;
    this.lastWatchAt = lastWatchAt;
  }
}
