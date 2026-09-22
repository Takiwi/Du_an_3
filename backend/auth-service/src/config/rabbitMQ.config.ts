import { registerAs } from '@nestjs/config';

export default registerAs('rabbitMq', () => ({
  rabbitMqUrl: process.env.RABBITMQ_URL,
}));
