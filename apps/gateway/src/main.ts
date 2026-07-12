import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { GrpcHttpExceptionFilter } from './filters/grpc-http-exception.filter';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);
  app.useGlobalFilters(new GrpcHttpExceptionFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
    }),
  );
  const PORT = process.env.PORT || 3000;

  const config = new DocumentBuilder()
    .setTitle('Pawn Gateway API')
    .setDescription('HTTP API for pledges, consumers and catalog')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  app.enableCors();

  await app.listen(PORT);
  console.log(`HTTP server running on port ${PORT}`);
  console.log('http://localhost:3000/api');
  console.log('http://localhost:3000/api/docs');
}

bootstrap();
