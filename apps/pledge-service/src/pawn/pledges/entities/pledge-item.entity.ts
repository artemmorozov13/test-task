import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Pledge } from './pledge.entity';

@Entity('pawn_pledge_items')
export class PledgeItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'pledge_id', type: 'uuid' })
  pledgeId: string;

  @ManyToOne(() => Pledge, (pledge) => pledge.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pledge_id' })
  pledge: Pledge;

  @Column({ name: 'catalog_item_id', type: 'uuid', nullable: true })
  catalogItemId: string | null;

  @Column({ name: 'category_id', type: 'uuid' })
  categoryId: string;

  @Column({ name: 'category_code', type: 'varchar', length: 40 })
  categoryCode: string;

  @Column({ name: 'category_name', type: 'varchar', length: 120 })
  categoryName: string;

  @Column({ type: 'varchar', length: 160 })
  name: string;

  @Column({ type: 'jsonb' })
  characteristics: Record<string, unknown>;

  @Column({ name: 'appraised_amount', type: 'decimal', precision: 14, scale: 2 })
  appraisedAmount: string;
}
