import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConsumerContract } from 'grpc-contracts';
import { ILike, Not, Repository } from 'typeorm';
import { normalizePhone } from 'src/utils/phone.util';
import { Consumer } from './entities/consumer.entity';
import { ConsumerMapper } from './mappers/consumer.mapper';

@Injectable()
export class ConsumersService {
  constructor(
    @InjectRepository(Consumer)
    private readonly consumers: Repository<Consumer>,
  ) {}

  async createConsumer(
    request: ConsumerContract.CreateConsumerRequest,
  ): Promise<ConsumerContract.ConsumerResponse> {
    const normalizedPhone = normalizePhone(request.phone);
    const passportNumber = request.passport_number?.trim() || null;
    const existing = await this.consumers.findOne({
      where: [{ normalizedPhone }, ...(passportNumber ? [{ passportNumber }] : [])],
    });

    if (existing) {
      throw new ConflictException('CLIENT_ALREADY_EXISTS');
    }

    let consumer: Consumer;
    try {
      consumer = await this.consumers.save(
        this.consumers.create({
          fullName: request.full_name.trim(),
          phone: request.phone.trim(),
          normalizedPhone,
          passportNumber,
        }),
      );
    } catch (error: any) {
      if (error?.code === '23505') {
        throw new ConflictException('CLIENT_ALREADY_EXISTS');
      }

      throw error;
    }

    return { consumer: ConsumerMapper.toGrpc(consumer) };
  }

  async updateConsumer(
    request: ConsumerContract.UpdateConsumerRequest,
  ): Promise<ConsumerContract.ConsumerResponse> {
    const consumer = await this.consumers.findOne({ where: { id: request.id } });
    if (!consumer) {
      throw new NotFoundException('CLIENT_NOT_FOUND');
    }

    const normalizedPhone = normalizePhone(request.phone);
    const passportNumber = request.passport_number?.trim() || null;
    const existing = await this.consumers.findOne({
      where: [
        { id: Not(request.id), normalizedPhone },
        ...(passportNumber ? [{ id: Not(request.id), passportNumber }] : []),
      ],
    });

    if (existing) {
      throw new ConflictException('CLIENT_ALREADY_EXISTS');
    }

    consumer.fullName = request.full_name.trim();
    consumer.phone = request.phone.trim();
    consumer.normalizedPhone = normalizedPhone;
    consumer.passportNumber = passportNumber;

    try {
      const saved = await this.consumers.save(consumer);
      return { consumer: ConsumerMapper.toGrpc(saved) };
    } catch (error: any) {
      if (error?.code === '23505') {
        throw new ConflictException('CLIENT_ALREADY_EXISTS');
      }

      throw error;
    }
  }

  async getConsumer(
    request: ConsumerContract.GetConsumerRequest,
  ): Promise<ConsumerContract.ConsumerResponse> {
    const consumer = await this.consumers.findOne({ where: { id: request.id } });
    if (!consumer) {
      throw new NotFoundException('CLIENT_NOT_FOUND');
    }

    return { consumer: ConsumerMapper.toGrpc(consumer) };
  }

  async searchConsumers(
    request: ConsumerContract.SearchConsumersRequest,
  ): Promise<ConsumerContract.ConsumerListResponse> {
    const query = request.query.trim();
    const normalized = normalizePhone(query);
    const consumers = await this.consumers.find({
      where: [
        { fullName: ILike(`%${query}%`) },
        { normalizedPhone: ILike(`%${normalized}%`) },
        { passportNumber: ILike(`%${query}%`) },
      ],
      take: request.limit || 20,
      order: { createdAt: 'DESC' },
    });

    return { consumers: consumers.map(ConsumerMapper.toGrpc) };
  }
}
