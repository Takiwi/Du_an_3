import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SignedParamsDto {
  @ApiProperty({
    description: 'CloudFront canned/custom policy',
    example:
      'eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly8qIiwiQ29uZGl0aW9uIjp7IkRhdGVMZXNzVGhhbiI6eyJBV1M6RXBvY2hUaW1lIjoxNzM5ODc2MDAwfX19XX0_',
  })
  policy!: string;

  @ApiProperty({
    description: 'CloudFront signature',
    example: 'abc123signature...',
  })
  signature!: string;

  @ApiProperty({
    description: 'CloudFront key pair ID',
    example: 'K2JC5XXXXXX',
  })
  keyPairId!: string;
}

export class StreamResponseDto {
  @ApiProperty({
    description: 'URL to the HLS master playlist (master.m3u8)',
    example: 'https://cdn.example.com/hls/123/master.m3u8',
  })
  manifestUrl!: string;

  @ApiPropertyOptional({
    description: 'CloudFront signed parameters (policy, signature, keyPairId)',
    type: () => SignedParamsDto,
  })
  signedParams?: SignedParamsDto;

  @ApiProperty({
    description: 'Expiration timestamp (epoch ms)',
    example: 1739876000000,
  })
  expiresAt!: number;
}
