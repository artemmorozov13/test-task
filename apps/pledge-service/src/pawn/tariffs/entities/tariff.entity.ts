import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('pawn_tariffs')
export class Tariff {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120, unique: true })
  name: string;

  @Column({ name: 'base_period_days', type: 'int' })
  basePeriodDays: number;

  @Column({ name: 'base_interest_rate', type: 'decimal', precision: 10, scale: 6 })
  baseInterestRate: string;

  @Column({ name: 'overdue_period_days', type: 'int', nullable: true })
  overduePeriodDays: number | null;

  @Column({ name: 'overdue_daily_interest_rate', type: 'decimal', precision: 10, scale: 6 })
  overdueDailyInterestRate: string;
}
