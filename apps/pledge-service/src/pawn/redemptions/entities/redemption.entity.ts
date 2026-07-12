import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Pledge } from '../../pledges/entities/pledge.entity';

@Entity('pawn_redemptions')
export class Redemption {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true })
  @Column({ name: 'pledge_id', type: 'uuid' })
  pledgeId: string;

  @OneToOne(() => Pledge)
  @JoinColumn({ name: 'pledge_id' })
  pledge: Pledge;

  @Column({ name: 'redemption_date', type: 'date' })
  redemptionDate: string;

  @Column({ name: 'principal_amount', type: 'decimal', precision: 14, scale: 2 })
  principalAmount: string;

  @Column({ name: 'base_interest_amount', type: 'decimal', precision: 14, scale: 2 })
  baseInterestAmount: string;

  @Column({ name: 'overdue_interest_amount', type: 'decimal', precision: 14, scale: 2 })
  overdueInterestAmount: string;

  @Column({ name: 'overdue_days', type: 'int' })
  overdueDays: number;

  @Column({ name: 'total_amount', type: 'decimal', precision: 14, scale: 2 })
  totalAmount: string;

  @Column({ name: 'tariff_snapshot', type: 'jsonb' })
  tariffSnapshot: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
