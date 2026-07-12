import { NestFactory } from '@nestjs/core';
import { createPawnServiceOptions } from 'grpc-contracts';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const appContext = await NestFactory.createApplicationContext(AppModule);
  const configService = appContext.get(ConfigService);
  
  const url = configService.get<string>('PAWN_SERVICE_URL');
  
  if (!url) {
    throw new Error('PAWN_SERVICE_URL is not defined');
  }
  
  console.log(`Starting pawn service on ${url}`);
  
  const app = await NestFactory.createMicroservice(
    AppModule,
    createPawnServiceOptions(url),
  );

  await app.listen();
  
  console.log('Pawn service is running');
  console.log(`gRPC server listening on ${url}`);
  
  await appContext.close();
}

bootstrap().catch(error => {
  console.error('Failed to start pawn service:', error);
  process.exit(1);
});
