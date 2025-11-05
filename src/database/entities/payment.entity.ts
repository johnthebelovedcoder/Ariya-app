import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { Booking } from './booking.entity';
import { Vendor } from './vendor.entity';

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
  CANCELLED = 'CANCELLED',
}

export enum PaymentMethod {
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  BANK_TRANSFER = 'BANK_TRANSFER',
  PAYSTACK = 'PAYSTACK',
  OTHER = 'OTHER',
}

@Entity()
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', default: PaymentStatus.PENDING })
  status: PaymentStatus;

  @Column({ type: 'varchar' })
  method: PaymentMethod;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  customerFee: number; // 3% fee from customer

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  vendorCommission: number; // 7% commission from vendor

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  platformRevenue: number; // Total revenue for Ariya (customerFee + vendorCommission)

  @Column({ nullable: true })
  transactionId?: string; // External payment gateway transaction ID

  @Column({ type: 'json', nullable: true }) // Store additional payment info like card details (masked), etc.
  paymentDetails?: any;

  @Column({ default: false })
  isRefunded: boolean;

  @Column({ nullable: true })
  refundedAt?: Date;

  @Column({ nullable: true })
  completedAt?: Date;

  @Column({ nullable: true })
  failedAt?: Date;

  // Relations
  @ManyToOne(() => User, user => user.payments)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: true })
  userId: string;

  @ManyToOne(() => Booking, booking => booking.payments)
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @Column({ nullable: true })
  bookingId: string;

  @ManyToOne(() => Vendor, vendor => vendor.payments)
  @JoinColumn({ name: 'vendor_id' })
  vendor: Vendor;

  @Column({ nullable: true })
  vendorId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}