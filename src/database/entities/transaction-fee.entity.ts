import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { Vendor } from './vendor.entity';

export enum FeeType {
  PLATFORM = 'PLATFORM',
  SUBSCRIPTION = 'SUBSCRIPTION',
  FEATURED_LISTING = 'FEATURED_LISTING',
  PREMIUM_SERVICE = 'PREMIUM_SERVICE',
}

export enum FeeStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

@Entity()
export class TransactionFee {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'varchar',
    length: 20,
    enum: Object.values(FeeType)
  })
  type: FeeType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  amountPaid: number;

  @Column({ type: 'decimal', precision: 5, scale: 2 }) // Percentage
  percentage: number;

  @Column({
    type: 'varchar',
    length: 20,
    default: FeeStatus.PENDING,
    enum: Object.values(FeeStatus)
  })
  status: FeeStatus;

  @Column({ nullable: true })
  description?: string;

  @Column({ nullable: true })
  referenceId?: string; // External reference ID (e.g., payment processor ID)

  @Column({ nullable: true })
  dueDate?: Date;

  @Column({ default: false })
  isPaid: boolean;

  @Column({ type: 'json', nullable: true }) // Store additional metadata
  metadata?: any;

  // Relations
  @ManyToOne(() => User, user => user.transactionFees)
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @Column({ nullable: true })
  userId?: string;

  @ManyToOne(() => Vendor, vendor => vendor.transactionFees)
  @JoinColumn({ name: 'vendor_id' })
  vendor?: Vendor;

  @Column({ nullable: true })
  vendorId?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}