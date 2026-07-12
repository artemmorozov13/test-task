import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConsumersController } from './consumers.controller';
import { Consumer } from './entities/consumer.entity';
import { ConsumersService } from './consumers.service';

@Module({
  imports: [TypeOrmModule.forFeature([Consumer])],
  controllers: [ConsumersController],
  providers: [ConsumersService],
})
export class ConsumersModule {}
