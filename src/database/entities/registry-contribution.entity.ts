import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { RegistryItem } from './registry-item.entity';
import { Guest } from './guest.entity';
import { User } from './user.entity';

export enum ContributionType {
  REGISTRY_ITEM = 'REGISTRY_ITEM',
  CASH_FUND = 'CASH_FUND',
  DONATION = 'DONATION',
}

export enum ContributionStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  COMPLETED = 'COMPLETED',
  REFUNDED = 'REFUNDED',
}

@Entity()
export class RegistryContribution {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'varchar',
    length: 20,
    enum: Object.values(ContributionType)
  })
  type: ContributionType;

  @Column({
    type: 'varchar',
    length: 20,
    default: ContributionStatus.PENDING,
    enum: Object.values(ContributionStatus)
  })
  status: ContributionStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ nullable: true })
  message?: string; // Personal message from contributor

  @Column({ nullable: true })
  contributorName?: string; // Name of person making contribution

  @Column({ nullable: true })
  contributorEmail?: string; // Email of person making contribution

  @Column({ type: 'json', nullable: true })
  paymentDetails?: any; // Store payment information

  @Column({ nullable: true })
  externalRegistryId?: string; // For linking to external registries

  @Column({ nullable: true })
  externalRegistryName?: string; // Name of external registry

  // Relations
  @ManyToOne(() => RegistryItem, registryItem => registryItem.contributions)
  @JoinColumn({ name: 'registry_item_id' })
  registryItem?: RegistryItem;

  @Column({ nullable: true })
  registryItemId?: string;

  @ManyToOne(() => Guest, guest => guest.contributions)
  @JoinColumn({ name: 'guest_id' })
  guest?: Guest;

  @Column({ nullable: true })
  guestId?: string;

  @ManyToOne(() => User, user => user.contributions)
  @JoinColumn({ name: 'contributor_user_id' })
  contributor?: User;

  @Column({ nullable: true })
  contributorUserId?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}