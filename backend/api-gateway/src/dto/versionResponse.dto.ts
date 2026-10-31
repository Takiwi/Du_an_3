import { ApiProperty } from '@nestjs/swagger';

export class VersionResponseDto {
  @ApiProperty({
    example: '1.0.0',
    description: 'Phiên bản hiện tại của API Gateway',
  })
  version: string;

  constructor(version: string) {
    this.version = version;
  }
}
