import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  if (process.env.NODE_ENV === 'production') {
    const jwt = process.env.JWT_SECRET ?? '';
    const refresh = process.env.JWT_REFRESH_SECRET ?? '';
    if (!jwt || jwt.includes('change-me') || jwt.includes('change-in-production')) {
      throw new Error('JWT_SECRET غير آمن للإنتاج — عيّن سراً قوياً في البيئة');
    }
    if (!refresh || refresh.includes('change-me') || refresh.includes('change-in-production')) {
      throw new Error('JWT_REFRESH_SECRET غير آمن للإنتاج — عيّن سراً قوياً في البيئة');
    }
  }

  if (process.env.SENTRY_DSN) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const Sentry = require('@sentry/node');
      Sentry.init({ dsn: process.env.SENTRY_DSN, tracesSampleRate: 0.1 });
    } catch {
      console.warn('Sentry not installed — skipping');
    }
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.enableCors({
    // يسمح بأصول إضافية (مثل سحب صور من فيسبوك عبر متصفح التطوير)
    origin: (
      process.env.CORS_ORIGINS?.split(',') ?? [
        'http://localhost:3000',
        'http://localhost:3001',
        'https://www.facebook.com',
        'https://facebook.com',
      ]
    ),
    credentials: true,
  });

  const uploadsRoot = join(process.cwd(), 'uploads');
  if (!existsSync(uploadsRoot)) mkdirSync(uploadsRoot, { recursive: true });
  // CORS على /uploads حتى تعمل الصور في html2canvas / PDF
  app.useStaticAssets(uploadsRoot, {
    prefix: '/uploads/',
    setHeaders: (res) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    },
  });

  app.setGlobalPrefix('v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Qazan Motors API')
    .setDescription('REST API for Qazan Motors dealership platform')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  const port = process.env.PORT ?? 4000;
  await app.listen(port);
  console.log(`🚀 Qazan Motors API running on http://localhost:${port}/v1`);
  console.log(`📚 Swagger docs: http://localhost:${port}/docs`);
}

bootstrap();
