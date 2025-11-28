import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS with callback function for better compatibility
  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, Postman, curl)
      if (!origin) {
        return callback(null, true);
      }

      // In development, allow localhost and 127.0.0.1 with any port
      const isDevelopment = process.env.NODE_ENV === 'development';
      const isLocalhost = origin.startsWith('http://localhost:') ||
                          origin.startsWith('http://127.0.0.1:');

      if (isDevelopment && isLocalhost) {
        callback(null, true);
      } else {
        // In production, use explicit allowed origins
        const allowedOrigins = [
          process.env.CORS_ORIGIN || 'http://localhost:5173',
        ];

        if (allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          console.log(`CORS blocked origin: ${origin}`);
          callback(new Error('Not allowed by CORS'));
        }
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    exposedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 3600,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // API prefix
  app.setGlobalPrefix('api/v1');

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Cerro Pangalillo API')
    .setDescription('API para la plataforma del Cerro Pangalillo')
    .setVersion('1.0')
    .addTag('biodiversidad')
    .addTag('microclimas')
    .addTag('visitas')
    .addTag('contenido')
    .addTag('rutas')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Aplicación corriendo en: http://localhost:${port}`);
  console.log(`Documentación Swagger en: http://localhost:${port}/api/docs`);
}
bootstrap();
