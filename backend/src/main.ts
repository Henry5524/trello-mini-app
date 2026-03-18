import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const PORT = process.env.PORT ?? 4000;
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  app.enableCors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Trello Mini App API')
    .setDescription(
      'REST API for a Trello-like task management application. ' +
        'Provides authentication, board management, and task tracking with automatic board assignment based on task status.',
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your JWT access token',
      },
      'JWT',
    )
    .addTag('Authentication', 'User registration, login, and profile endpoints')
    .addTag('Boards', 'Board CRUD operations')
    .addTag('Tasks', 'Task CRUD operations within boards')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  await app.listen(PORT);
  logger.log(`Server started on port ${PORT}`);
  logger.log(`Swagger documentation available at http://localhost:${PORT}/api/docs`);
}

void bootstrap();
