// apps/gateway/src/app/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CatalogModule } from 'src/catalog/catalog.module';
import { ConsumersModule } from 'src/consumers/consumers.module';
import { PawnModule } from 'src/pawn/pawn.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
    }),
    CatalogModule,
    ConsumersModule,
    PawnModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
