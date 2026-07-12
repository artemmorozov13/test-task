import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { CatalogSection } from '../../sections/entities/catalog-section.entity';
import { CatalogItem } from '../../items/entities/catalog-item.entity';

export type CharacteristicType = 'string' | 'number' | 'boolean' | 'enum';

export interface CharacteristicDefinition {
  code: string;
  name: string;
  type: CharacteristicType;
  required: boolean;
  enumValues?: string[];
}

@Entity('catalog_item_categories')
export class ItemCategory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'section_id', type: 'uuid' })
  sectionId: string;

  @ManyToOne(() => CatalogSection, (section) => section.categories, { nullable: false })
  @JoinColumn({ name: 'section_id' })
  section: CatalogSection;

  @Column({ name: 'parent_id', type: 'uuid', nullable: true })
  parentId: string | null;

  @ManyToOne(() => ItemCategory, (category) => category.children, { nullable: true })
  @JoinColumn({ name: 'parent_id' })
  parent: ItemCategory | null;

  @OneToMany(() => ItemCategory, (category) => category.parent)
  children: ItemCategory[];

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'varchar', length: 40, unique: true })
  code: string;

  @Column({ type: 'jsonb' })
  characteristics: CharacteristicDefinition[];

  @OneToMany(() => CatalogItem, (item) => item.category)
  items: CatalogItem[];
}
