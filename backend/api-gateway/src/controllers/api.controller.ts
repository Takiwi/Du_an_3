import { Controller, Get } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ApiCommonErrors } from '@packages/api-docs';
import { HealthResponseDto } from 'src/dto/healthResponse.dto';
import { VersionResponseDto } from 'src/dto/versionResponse.dto';

@ApiTags('Health & Monitoring')
@ApiCommonErrors()
@SkipThrottle()
@Controller()
export class HealthController {
  @ApiOperation({
    summary: 'Kiểm tra trạng thái sức khỏe (Health Check)',
    description: 'Trả về trạng thái hoạt động tổng quan của API Gateway',
  })
  @ApiResponse({
    status: 200,
    description: 'API Gateway hoạt động bình thường',
    type: HealthResponseDto,
  })
  @Get('health')
  health(): HealthResponseDto {
    return {
      status: 'ok',
      service: 'api-gateway',
      timestamp: new Date().toISOString(),
    };
  }

  @ApiOperation({
    summary: 'Lấy thông tin phiên bản (Version Info)',
    description: 'Trả về phiên bản hiện tại của ứng dụng API Gateway',
  })
  @ApiResponse({
    status: 200,
    description: 'Thông tin phiên bản API Gateway',
    type: VersionResponseDto,
  })
  @Get('version')
  version(): VersionResponseDto {
    return {
      version: process.env.APP_VERSION ?? '1.0.0',
    };
  }

  @ApiOperation({
    summary: 'Kubernetes Liveness Probe',
    description: 'Kiểm tra container API Gateway còn sống hay không',
  })
  @ApiResponse({
    status: 200,
    description: 'Container API Gateway vẫn hoạt động',
    schema: { type: 'object', example: {} },
  })
  @Get('health/live')
  live(): Record<string, never> {
    return {};
  }

  @ApiOperation({
    summary: 'Kubernetes Readiness Probe',
    description: 'Kiểm tra container API Gateway đã sẵn sàng nhận traffic chưa',
  })
  @ApiResponse({
    status: 200,
    description: 'API Gateway đã sẵn sàng tiếp nhận request',
    schema: { type: 'object', example: {} },
  })
  @Get('health/ready')
  ready(): Record<string, never> {
    return {};
  }
}
