import { ConfigService } from "@nestjs/config";

export const DEFAULT_RMQ_SOCKET_TIMEOUT_MS = 10_000;
export const DEFAULT_RMQ_HEARTBEAT_SECONDS = 30;
export const DEFAULT_RMQ_PREFETCH_COUNT = 10;

export function buildRabbitmqUri(configService: ConfigService): string {
  const user = configService.get<string>("RABBITMQ_USER");
  const pass = configService.get<string>("RABBITMQ_PASS");
  const host = configService.get<string>("RABBITMQ_HOST");
  const port = configService.get<string>("RABBITMQ_PORT");
  const vhost = configService.get<string>("RABBITMQ_VHOST");

  if (!user || !pass || !host || !port || !vhost) {
    throw new Error("Missing RabbitMQ configuration in .env file");
  }

  const encodedVhost = encodeURIComponent(vhost);
  return `amqp://${user}:${pass}@${host}:${port}/${encodedVhost}?heartbeat=${DEFAULT_RMQ_HEARTBEAT_SECONDS}`;
}
