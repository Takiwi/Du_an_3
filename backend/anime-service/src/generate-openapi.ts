import { generateOpenApiSpec } from '@packages/api-docs';
import { AppModule } from './app.module';
import path from 'path';

async function generate() {
  await generateOpenApiSpec({
    appModule: AppModule,
    title: 'Anime Service API',
    description: 'Tài liệu API cho Anime Service',
    version: '1.0',
    globalPrefix: '/api/v1',
    bearerAuth: true,
    outputPath: [
      path.resolve(__dirname, '../openapi.json'),
      path.resolve(__dirname, '../../../frontend/swaggers/anime.openapi.json'),
    ],
  });
}

generate().catch((err) => {
  console.error('Failed to generate OpenAPI for anime-service:', err);
  process.exit(1);
});
