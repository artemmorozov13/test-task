import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ItemCategory } from '../../categories/entities/item-category.entity';

@Entity('catalog_items')
export class CatalogItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'category_id', type: 'uuid' })
  categoryId: string;

  @ManyToOne(() => ItemCategory, (category) => category.items, { nullable: false })
  @JoinColumn({ name: 'category_id' })
  category: ItemCategory;

  @Column({ type: 'varchar', length: 160 })
  name: string;

  @Column({ type: 'jsonb' })
  characteristics: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
