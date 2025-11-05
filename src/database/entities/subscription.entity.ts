import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

export enum SubscriptionType {
  BASIC = 'BASIC',
  PREMIUM = 'PREMIUM',
  ENTERPRISE = 'ENTERPRISE',
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
}

@Entity()
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: SubscriptionType })
  type: SubscriptionType;

  @Column({ type: 'enum', enum: SubscriptionStatus, default: SubscriptionStatus.INACTIVE })
  status: SubscriptionStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ nullable: true })
  currency: string;

  @Column({ type: 'timestamp' }) // When subscription started
  startDate: Date;

  @Column({ type: 'timestamp' }) // When subscription ends
  endDate: Date;

  @Column({ nullable: true }) // When the subscription was cancelled (if applicable)
  cancelledAt?: Date;

  @Column({ default: false }) // Whether auto-renewal is enabled
  autoRenew: boolean;

  @Column({ default: false }) // Whether the subscription is active
  isActive: boolean;

  @Column({ type: 'json', nullable: true }) // Store additional plan features or metadata
  features?: any;

  @Column({ type: 'json', nullable: true }) // Store payment history
  paymentHistory?: any;

  // Relations
  @ManyToOne(() => User, user => user.subscriptions)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: true })
  userId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}