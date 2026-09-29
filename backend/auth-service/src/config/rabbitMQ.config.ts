import { registerAs } from '@nestjs/config';

export default registerAs('rmq', () => ({
  rmq_user: process.env.RABBITMQ_USER,
  rmq_pass: process.env.RABBITMQ_PASS,
  rmq_host: process.env.RABBITMQ_HOST,
  rmq_port: process.env.RABBITMQ_PORT,
  rmq_vhost: process.env.RABBITMQ_VHOST,
}));
