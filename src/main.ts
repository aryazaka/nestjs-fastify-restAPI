import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import helmet from '@fastify/helmet';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import multipart from '@fastify/multipart';
import cors from '@fastify/cors';
import { Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
    {
      snapshot: true,
    },
  );
  const logger = new Logger('Bootstrap');
  const configService = app.get(ConfigService);

  // app.enableCors();
  await app.register(cors, {
    origin: true, // atau ['http://localhost:3000'] sesuai frontend kamu
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });
  await app.register(helmet);
  await app.register(multipart);

  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // Connect to RabbitMQ for notifications
  const rmqUrl = configService.get<string>('RABBITMQ_URL');
  const notificationQueue = configService.get<string>(
    'RABBITMQ_NOTIFICATION_QUEUE_NAME',
  );

  if (rmqUrl && notificationQueue) {
    app.connectMicroservice({
      transport: Transport.RMQ,
      options: {
        urls: [rmqUrl],
        queue: notificationQueue,
        queueOptions: {
          durable: true,
        },
      },
    });
    logger.log(`Connecting to Notification queue`);
  } else {
    logger.error(
      'RABBITMQ_URL or RABBITMQ_NOTIFICATION_QUEUE_NAME is not defined.',
    );
  }

  await app.startAllMicroservices();

  // 👉 Swagger hanya aktif saat bukan production
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('API Documentation')
      .setDescription('The API description for the project')
      .setVersion('1.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT', // opsional
          in: 'header',
        },
        'access-token', // ini adalah nama scheme, nanti dipakai di @ApiBearerAuth()
      )
      .build();

    const document = SwaggerModule.createDocument(app, config, {
      deepScanRoutes: true,
    });
    // setup UI pakai URL
    SwaggerModule.setup('api-docs', app, document, {
      swaggerOptions: {
        url: '/api-docs-json',
        docExpansion: 'none',
      },
    });

    logger.log(
      `📚 Swagger UI available at http://localhost:${process.env.PORT || 8000}/api-docs`,
    );
  }

  await app.listen(process.env.PORT || 8000, '0.0.0.0');
  logger.log(`🚀 Server ready on http://localhost:${process.env.PORT || 8000}`);
}

bootstrap();
