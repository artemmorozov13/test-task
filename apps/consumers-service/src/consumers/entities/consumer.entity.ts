import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('consumers')
export class Consumer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ name: 'full_name', type: 'varchar', length: 240 })
  fullName: string;

  @Column({ type: 'varchar', length: 40 })
  phone: string;

  @Index({ unique: true })
  @Column({ name: 'normalized_phone', type: 'varchar', length: 20 })
  normalizedPhone: string;

  @Index({ unique: true, where: 'passport_number IS NOT NULL' })
  @Column({ name: 'passport_number', type: 'varchar', length: 40, nullable: true })
  passportNumber: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
