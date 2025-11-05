import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Event } from './event.entity';
import { Registry } from './registry.entity';
import { RegistryContribution } from './registry-contribution.entity';

export enum RegistryItemType {
  PHYSICAL = 'PHYSICAL',
  CASH_FUND = 'CASH_FUND',
  EXPERIENCE = 'EXPERIENCE',
  DONATION = 'DONATION',
}

export enum RegistryItemStatus {
  AVAILABLE = 'AVAILABLE',
  RESERVED = 'RESERVED',
  PURCHASED = 'PURCHASED',
}

@Entity()
export class RegistryItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  price?: number;

  @Column({
    type: 'varchar',
    length: 20,
    enum: Object.values(RegistryItemType)
  })
  type: RegistryItemType;

  @Column({
    type: 'varchar',
    length: 20,
    default: RegistryItemStatus.AVAILABLE,
    enum: Object.values(RegistryItemStatus)
  })
  status: RegistryItemStatus;

  @Column({ nullable: true })
  imageUrl?: string;

  @Column({ default: 1 })
  quantity: number;

  @Column({ default: 0 })
  reservedCount: number;

  @Column({ default: 0 })
  purchasedCount: number;

  @Column({ type: 'json', nullable: true })
  metadata?: any; // For storing additional info like store links, etc.

  @Column({ type: 'json', nullable: true })
  reservationDetails?: any; // Store details about who reserved what

  @Column({ type: 'json', nullable: true })
  purchaseDetails?: any; // Store details about purchases

  // Relations
  @ManyToOne(() => Event, event => event.registryItems)
  @JoinColumn({ name: 'event_id' })
  event: Event;

  @Column({ nullable: true })
  eventId: string;

  @ManyToOne(() => Registry, registry => registry.items)
  @JoinColumn({ name: 'registry_id' })
  registry?: Registry;

  @Column({ nullable: true })
  registryId?: string;

  @OneToMany(() => RegistryContribution, contribution => contribution.registryItem)
  contributions: RegistryContribution[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}