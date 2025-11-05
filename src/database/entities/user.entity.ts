import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany, Index } from 'typeorm';
import { Event } from './event.entity';
import { Vendor } from './vendor.entity';
import { Booking } from './booking.entity';
import { Message } from './message.entity';
import { Payment } from './payment.entity';
import { RegistryContribution } from './registry-contribution.entity';
import { EventTemplate } from './event-template.entity';
import { UserAnalytics } from './user-analytics.entity';
import { ModerationLog } from './moderation-log.entity';
import { TransactionFee } from './transaction-fee.entity';
import { Subscription } from './subscription.entity';
import { UserActivityLog } from './user-activity-log.entity';
import { Payout } from './payout.entity';
import { ListingPurchase } from './listing-purchase.entity';
import { Integration } from './integration.entity';
import { UserPermission } from './user-permission.entity';

export enum UserRole {
  GUEST = 'GUEST',
  PLANNER = 'PLANNER',
  VENDOR = 'VENDOR',
  ADMIN = 'ADMIN',
}

@Entity()
@Index(['email']) // Index on email for faster lookups
@Index(['role']) // Index on role for filtering by user type
@Index(['isVerified', 'isActive']) // Index on common filter combination
@Index(['createdAt']) // Index on creation date for time-based queries
export class User {
  @PrimaryGeneratedColumn('uuid')
  @Index() // Index primary key by default
  id: string;

  @Column({ unique: true })
  @Index({ unique: true }) // Unique index on email
  email: string;

  @Column()
  password: string;

  @Column()
  @Index() // Index on name for search
  name: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.PLANNER })
  @Index() // Index on role for fast filtering
  role: UserRole;

  @Column({ default: true })
  @Index() // Index on active status
  isActive: boolean;

  @Column({ default: false })
  @Index() // Index on verification status
  isVerified: boolean;

  @Column({ default: false })
  @Index() // Index on suspended status
  isSuspended: boolean;

  @Column({ default: false })
  @Index() // Index to differentiate guest vs registered users
  isGuest: boolean; // True for guest users who haven't registered

  @Column({ nullable: true })
  guestSessionId?: string; // Track guest sessions for persistence across visits

  @Column({ default: false })
  hasVendorProfile: boolean; // Whether user has a vendor profile

  @Column({ default: 0 })
  failedLoginAttempts: number;

  @Column({ nullable: true })
  @Index() // Index on lockout time for cleanup queries
  lockoutUntil?: Date;

  @Column({ default: 0 })
  tokenVersion: number;

  @Column({ nullable: true })
  @Index() // Index on last login for activity queries
  lastLoginAt?: Date;

  @Column({ nullable: true })
  @Index() // Index on password change time for security queries
  passwordChangedAt?: Date;

  @CreateDateColumn()
  @Index() // Index on creation date
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @OneToMany(() => Event, event => event.user)
  events: Event[];

  @OneToMany(() => Booking, booking => booking.user)
  bookings: Booking[];

  @OneToMany(() => Payment, payment => payment.user)
  payments: Payment[];

  @OneToMany(() => Message, message => message.sender)
  sentMessages: Message[];

  @OneToMany(() => Message, message => message.receiver)
  receivedMessages: Message[];

  @OneToMany(() => RegistryContribution, contribution => contribution.contributor)
  contributions: RegistryContribution[];

  @OneToMany(() => EventTemplate, template => template.createdBy)
  eventTemplates: EventTemplate[];

  @OneToMany(() => UserAnalytics, analytics => analytics.user)
  analytics: UserAnalytics[];

  @OneToMany(() => ModerationLog, log => log.moderator)
  moderationLogs: ModerationLog[];

  @OneToMany(() => ModerationLog, log => log.submittedBy)
  contentForModeration: ModerationLog[];

  @OneToMany(() => TransactionFee, fee => fee.user)
  transactionFees: TransactionFee[];

  @OneToMany(() => Subscription, subscription => subscription.user)
  subscriptions: Subscription[];

  @OneToMany(() => UserActivityLog, log => log.user)
  activityLogs: UserActivityLog[];

  @OneToMany(() => Payout, payout => payout.user)
  payouts: Payout[];

  @OneToMany(() => ListingPurchase, purchase => purchase.user)
  listingPurchases: ListingPurchase[];

  @OneToMany(() => Integration, integration => integration.user)
  integrations: Integration[];

  @OneToMany(() => UserPermission, permission => permission.user)
  permissions: UserPermission[];

  @OneToMany(() => Vendor, (vendor) => vendor.user)
  vendors: Vendor[];

  @Column({ nullable: true })
  @Index()
  vendorId?: string;

  @Column({ nullable: true })
  avatarUrl?: string; // URL to user's avatar image
}