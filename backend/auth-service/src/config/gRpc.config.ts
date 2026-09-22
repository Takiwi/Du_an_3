import { registerAs } from '@nestjs/config';

export default registerAs('gRpc', () => ({
  userServiceUrl: process.env.GRPC_USER_SERVICE_URL,
}));
