import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { ItemCategory } from '../../categories/entities/item-category.entity';

@Entity('catalog_sections')
export class CatalogSection {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'varchar', length: 40, unique: true })
  code: string;

  @OneToMany(() => ItemCategory, (category) => category.section)
  categories: ItemCategory[];
}
