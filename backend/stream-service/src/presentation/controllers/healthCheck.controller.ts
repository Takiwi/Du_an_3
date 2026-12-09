import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ApiCommonErrors } from '@packages/api-docs';

export class HealthResponseDto {
  @ApiProperty({ example: 'ok', description: 'Trạng thái hoạt động của service' })
  status!: string;

  @ApiProperty({ example: 'stream-service', description: 'Tên dịch vụ' })
  service!: string;

  @ApiProperty({
    example: '2026-10-31T07:50:00.000Z',
    description: 'Thời điểm kiểm tra (ISO 8601)',
  })
  timestamp!: string;
}

export class VersionResponseDto {
  @ApiProperty({ example: '1.0.0', description: 'Phiên bản hiện tại của service' })
  version!: string;
}

@ApiTags('Health & Monitoring')
@ApiCommonErrors()
@Controller()
export class HealthCheckController {
  @ApiOperation({
    summary: 'Kiểm tra trạng thái sức khỏe (Health Check)',
    description: 'Trả về trạng thái hoạt động tổng quan của stream-service',
  })
  @ApiResponse({
    status: 200,
    description: 'stream-service hoạt động bình thường',
    type: HealthResponseDto,
  })
  @Get('health')
  health(): HealthResponseDto {
    return {
      status: 'ok',
      service: 'stream-service',
      timestamp: new Date().toISOString(),
    };
  }

  @ApiOperation({
    summary: 'Lấy thông tin phiên bản (Version Info)',
    description: 'Trả về phiên bản hiện tại của stream-service',
  })
  @ApiResponse({
    status: 200,
    description: 'Thông tin phiên bản stream-service',
    type: VersionResponseDto,
  })
  @Get('version')
  version(): VersionResponseDto {
    return {
      version: process.env.APP_VERSION ?? '1.0.0',
    };
  }

  @ApiOperation({
    summary: 'Liveness Probe',
    description: 'Kiểm tra container stream-service còn sống hay không',
  })
  @ApiResponse({
    status: 200,
    description: 'Container stream-service vẫn hoạt động',
    schema: { type: 'object', example: {} },
  })
  @Get('health/live')
  live(): Record<string, never> {
    return {};
  }

  @ApiOperation({
    summary: 'Readiness Probe',
    description: 'Kiểm tra container stream-service đã sẵn sàng nhận traffic chưa',
  })
  @ApiResponse({
    status: 200,
    description: 'stream-service đã sẵn sàng tiếp nhận request',
    schema: { type: 'object', example: {} },
  })
  @Get('health/ready')
  ready(): Record<string, never> {
    return {};
  }
}
