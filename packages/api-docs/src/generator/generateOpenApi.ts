import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule, OpenAPIObject } from '@nestjs/swagger';
import * as fs from 'fs';
import * as path from 'path';

export interface GenerateOpenApiOptions {
  appModule: any;
  title: string;
  version?: string;
  description?: string;
  outputPath?: string | string[];
  globalPrefix?: string;
  bearerAuth?: boolean;
}

export async function generateOpenApiSpec(
  options: GenerateOpenApiOptions,
): Promise<OpenAPIObject> {
  const app = await NestFactory.create(options.appModule, {
    preview: true,
    logger: false,
  });

  if (options.globalPrefix) {
    app.setGlobalPrefix(options.globalPrefix);
  }

  const builder = new DocumentBuilder()
    .setTitle(options.title)
    .setVersion(options.version ?? '1.0');

  if (options.description) {
    builder.setDescription(options.description);
  }

  if (options.bearerAuth) {
    builder.addBearerAuth();
  }

  const config = builder.build();
  const document = SwaggerModule.createDocument(app, config);

  if (options.outputPath) {
    const paths = Array.isArray(options.outputPath)
      ? options.outputPath
      : [options.outputPath];

    for (const outPath of paths) {
      const resolvedPath = path.resolve(outPath);
      const dir = path.dirname(resolvedPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(
        resolvedPath,
        JSON.stringify(document, null, 2),
        'utf-8',
      );
    }
  }

  await app.close();
  return document;
}
