import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function configureOpenApi(app: INestApplication): void {
  if (process.env.NODE_ENV === 'production') return;
  const config = new DocumentBuilder()
    .setTitle('Verdant Market API')
    .setDescription(
      'Academic database-free commerce API. Data, sessions, carts, and orders are volatile and local to this process. Orders do not represent payment.',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup(
    'api',
    app,
    () => SwaggerModule.createDocument(app, config),
    {
      jsonDocumentUrl: 'api-json',
      yamlDocumentUrl: 'api-yaml',
    },
  );
}
