import { generateOpenApiSpec } from '@packages/api-docs';
import { AppModule } from './app.module';
import path from 'path';

async function generate() {
  await generateOpenApiSpec({
    appModule: AppModule,
    title: 'Auth service API',
    description: 'Tài liệu api cho auth service',
    version: '1.0',
    globalPrefix: '/api/v1',
    bearerAuth: true,
    outputPath: [
      path.resolve(__dirname, '../openapi.json'),
      path.resolve(__dirname, '../../../frontend/swaggers/auth.openapi.json'),
    ],
  });
}

generate().catch((err) => {
  console.error('Error generating OpenAPI:', err);
  process.exit(1);
});
