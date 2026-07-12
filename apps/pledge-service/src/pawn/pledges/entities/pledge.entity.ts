import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Tariff } from 'src/pawn/tariffs/entities/tariff.entity';
import { Redemption } from 'src/pawn/redemptions/entities/redemption.entity';
import { PledgeItem } from './pledge-item.entity';

export enum PledgeStatus {
  ACTIVE = 'active',
  REDEEMED = 'redeemed',
}

@Entity('pawn_pledges')
export class Pledge {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'consumer_id', type: 'uuid' })
  consumerId: string;

  @Column({ name: 'consumer_full_name', type: 'varchar', length: 240 })
  consumerFullName: string;

  @Column({ name: 'consumer_phone', type: 'varchar', length: 40 })
  consumerPhone: string;

  @Column({ name: 'consumer_passport_number', type: 'varchar', length: 40, nullable: true })
  consumerPassportNumber: string | null;

  @Column({ name: 'tariff_id', type: 'uuid' })
  tariffId: string;

  @ManyToOne(() => Tariff)
  @JoinColumn({ name: 'tariff_id' })
  tariff: Tariff;

  @Column({ name: 'created_date', type: 'date' })
  createdDate: string;

  @Column({ name: 'base_period_end_date', type: 'date' })
  basePeriodEndDate: string;

  @Column({ name: 'principal_amount', type: 'decimal', precision: 14, scale: 2 })
  principalAmount: string;

  @Column({ type: 'varchar', length: 20, default: PledgeStatus.ACTIVE })
  status: PledgeStatus;

  @OneToMany(() => PledgeItem, (item) => item.pledge, { cascade: true })
  items: PledgeItem[];

  @OneToOne(() => Redemption, (redemption) => redemption.pledge)
  redemption?: Redemption;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
