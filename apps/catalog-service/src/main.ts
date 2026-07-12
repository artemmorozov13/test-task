import { NestFactory } from '@nestjs/core';
import { createCatalogServiceOptions } from 'grpc-contracts';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const appContext = await NestFactory.createApplicationContext(AppModule);
  const configService = appContext.get(ConfigService);
  
  const url = configService.get<string>('CATALOG_SERVICE_URL');
  
  if (!url) {
    throw new Error('CATALOG_SERVICE_URL is not defined');
  }
  
  console.log(`Starting catalog service on ${url}`);
  
  const app = await NestFactory.createMicroservice(
    AppModule,
    createCatalogServiceOptions(url),
  );

  await app.listen();
  
  console.log('Catalog service is running');
  console.log(`gRPC server listening on ${url}`);
  
  await appContext.close();
}

bootstrap().catch(error => {
  console.error('Failed to start catalog service:', error);
  process.exit(1);
});
