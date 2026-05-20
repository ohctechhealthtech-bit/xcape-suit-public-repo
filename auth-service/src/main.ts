import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import * as cookieParser from 'cookie-parser';
import * as express from 'express';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });
  const configService = app.get(ConfigService);

  // CORS configuration for cross-domain SSO
  const allowedOrigins =
    configService
      .get<string>('ALLOWED_ORIGINS')
      ?.split(',')
      .map((o) => o.trim()) ?? [];

  app.use(cookieParser.default());

  // Enable JSON body parsing for non-auth routes (bodyParser: false is needed for better-auth)
  app.use('/professional-requests', express.json());
  app.use('/users', express.json());
  app.use('/client-invitations', express.json());
  app.use('/supabase', express.json());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          scriptSrc: ["'self'", 'https://cdn.jsdelivr.net'],
          scriptSrcElem: ["'self'", 'https://cdn.jsdelivr.net'],
          styleSrc: [
            "'self'",
            "'unsafe-inline'", // Scalar injects styles
            'https://cdn.jsdelivr.net',
          ],
        },
      },
    }),
  );

  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        console.log('allowed origin', origin);
        callback(null, true);
      } else {
        console.log('not allowed origin', origin);
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  });

  if (configService.get<string>('NODE_ENV') === 'production') {
    await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
  } else {
    await app.listen(process.env.PORT ?? 3000);
  }

  console.log(
    `Server is running on port ${process.env.PORT ?? 3000} : v1.0.11`,
  );
}
// eslint-disable-next-line @typescript-eslint/no-floating-promises
bootstrap();
