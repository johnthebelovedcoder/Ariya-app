import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { Vendor } from './vendor.entity';

export enum PayoutStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

export enum PayoutMethod {
  BANK_TRANSFER = 'BANK_TRANSFER',
  PAYPAL = 'PAYPAL',
  STRIPE = 'STRIPE',
  CHECK = 'CHECK',
}

@Entity()
export class Payout {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({
    type: 'varchar',
    length: 20,
    default: PayoutStatus.PENDING,
    enum: Object.values(PayoutStatus)
  })
  status: PayoutStatus;

  @Column({
    type: 'varchar',
    length: 20,
    enum: Object.values(PayoutMethod)
  })
  method: PayoutMethod;

  @Column({ nullable: true })
  reference?: string;

  @Column({ nullable: true, type: 'json' }) // Store method-specific details like bank account info
  details?: any;

  @Column({ nullable: true })
  failureReason?: string;

  @Column({ nullable: true })
  failedAt?: Date;

  @Column({ nullable: true })
  processedAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => User, user => user.payouts)
  user: User;

  @Column({ nullable: true })
  userId: string;

  @ManyToOne(() => Vendor, { nullable: true })
  vendor: Vendor;

  @Column({ nullable: true })
  vendorId: string;
}