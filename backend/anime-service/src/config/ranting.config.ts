import { registerAs } from '@nestjs/config';

export default registerAs('rating', () => ({
  rankingThreshold: Number(process.env.RATING_THRESHOLD ?? 7),
}));
