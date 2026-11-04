import { Controller, UseFilters } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { type CreateUploadUrlRequest } from '@packages/grpc';
import { CreateUploadImageUrlUseCase } from '@application/usecases/createUploadImageUrl.usecase';
import { GRpcExceptionFilter } from '../filters/gRpcException.filter';

@UseFilters(GRpcExceptionFilter)
@Controller()
export class UserGRpcController {
  constructor(
    private readonly createUploadImageUrlUseCase: CreateUploadImageUrlUseCase,
  ) {}

  @GrpcMethod('MediaService', 'CreateUploadUrl')
  async createUploadUrlRpc(data: CreateUploadUrlRequest) {
    const result = await this.createUploadImageUrlUseCase.execute(data);

    if (result.isErr()) {
      throw result.error;
    }

    return result.value;
  }
}
