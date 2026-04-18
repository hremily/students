import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import cors from 'cors';
import { PrismaService } from './infrastructure/database/prisma/prisma.service';
import { AppConfigService } from './infrastructure/config/config.service';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1/');

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.use(
    helmet({
      crossOriginOpenerPolicy: false,
      crossOriginEmbedderPolicy: false,
      originAgentCluster: false,
    }),
  );

  app.use(
    cors({
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      credentials: false,
    }),
  );

  app.use(cookieParser());

  const prisma = app.get(PrismaService);
  await prisma.$connect();

  const shutdown = (signal: string) => {
    void (async () => {
      try {
        await app.close();
      } finally {
        await prisma.$disconnect();
        process.kill(process.pid, signal);
      }
    })();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  const swaggerConfig = new DocumentBuilder()
    .setTitle('API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api-docs', app, document);

  const configService = app.get(AppConfigService);
  await app.listen(configService.port);

  console.log(
    `Server is running on http://localhost:${configService.port}/api`,
  );

  console.log(
    `Swagger available at http://localhost:${configService.port}/api-docs`,
  );
}

void bootstrap();
