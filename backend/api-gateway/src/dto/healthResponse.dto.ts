import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({
    example: 'ok',
    description: 'Trạng thái hoạt động của gateway',
  })
  status: string;

  @ApiProperty({
    example: 'api-gateway',
    description: 'Tên dịch vụ',
  })
  service: string;

  @ApiProperty({
    example: '2026-10-31T07:50:00.000Z',
    description: 'Thời điểm kiểm tra (ISO 8601)',
  })
  timestamp: string;

  constructor(status: string, service: string, timestamp: string) {
    this.status = status;
    this.service = service;
    this.timestamp = timestamp;
  }
}
