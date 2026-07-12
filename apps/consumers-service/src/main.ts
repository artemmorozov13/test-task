import { NestFactory } from '@nestjs/core';
import { createConsumerServiceOptions } from 'grpc-contracts';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const appContext = await NestFactory.createApplicationContext(AppModule);
  const configService = appContext.get(ConfigService);
  
  const url = configService.get<string>('CONSUMER_SERVICE_URL');
  
  if (!url) {
    throw new Error('CONSUMER_SERVICE_URL is not defined');
  }
  
  console.log(`Starting consumer service on ${url}`);
  
  const app = await NestFactory.createMicroservice(
    AppModule,
    createConsumerServiceOptions(url),
  );

  await app.listen();
  
  console.log('Consumer service is running');
  console.log(`gRPC server listening on ${url}`);
  
  await appContext.close();
}

bootstrap().catch(error => {
  console.error('Failed to start consumer service:', error);
  process.exit(1);
});
