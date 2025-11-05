import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { Booking } from './booking.entity';
import { Review } from './review.entity';
import { Payment } from './payment.entity';
import { PortfolioItem } from './portfolio-item.entity';
import { VendorAvailability } from './vendor-availability.entity';
import { VendorAnalytics } from './vendor-analytics.entity';
import { TransactionFee } from './transaction-fee.entity';
import { Payout } from './payout.entity';
import { ListingPurchase } from './listing-purchase.entity';

export enum VendorCategory {
  VENUE = 'VENUE',
  DJ = 'DJ',
  MC = 'MC',
  CATERING = 'CATERING',
  DECORATION = 'DECORATION',
  FLORIST = 'FLORIST',
  TRANSPORT = 'TRANSPORT',
  PHOTOGRAPHY = 'PHOTOGRAPHY',
  VIDEOGRAPHY = 'VIDEOGRAPHY',
  PLANNING = 'PLANNING',
  EQUIPMENT = 'EQUIPMENT',
  RENTAL = 'RENTAL',
  BEAUTY = 'BEAUTY',
  CLOTHING = 'CLOTHING',
  STATIONERY = 'STATIONERY',
  SECURITY = 'SECURITY',
  CLEANING = 'CLEANING',
  TRAVEL = 'TRAVEL',
  OTHER = 'OTHER',
}

@Entity()
export class Vendor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'text' }) // Changed from enum to text for SQLite compatibility
  category: VendorCategory;

  @Column({ type: 'text', nullable: true })
  servicesOffered?: string;

  @Column({ type: 'json', nullable: true }) // Store as JSON object for portfolio
  portfolio?: any;

  @Column({ default: 0 })
  rating: number;

  @Column({ default: 0 })
  totalReviews: number;

  @Column({ default: 0 })
  startingPrice: number;

  @Column({ nullable: true })
  contactEmail?: string;

  @Column({ nullable: true })
  contactPhone?: string;

  @Column({ nullable: true })
  website?: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isFeatured: boolean;

  @Column({ type: 'json', nullable: true }) // Store as JSON object for availability
  availability?: any;

  @Column({ default: 0 })
  bookingCount: number;

  // Relations
  @ManyToOne(() => User, user => user.vendors, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: true })
  userId: string;

  @Column({ default: false })
  isVerified: boolean; // Whether vendor profile is verified by admin

  @Column({ default: false })
  isApproved: boolean; // Whether vendor is approved to receive bookings

  @Column({ default: false })
  isSuspended: boolean; // Whether vendor is temporarily suspended

  @OneToMany(() => Booking, booking => booking.vendor)
  bookings: Booking[];

  @OneToMany(() => Payment, payment => payment.vendor)
  payments: Payment[];

  @OneToMany(() => Review, review => review.vendor)
  reviews: Review[];

  @OneToMany(() => PortfolioItem, portfolioItem => portfolioItem.vendor)
  portfolioItems: PortfolioItem[];

  @OneToMany(() => VendorAvailability, availability => availability.vendor)
  availabilities: VendorAvailability[];

  @OneToMany(() => VendorAnalytics, analytics => analytics.vendor)
  analytics: VendorAnalytics[];

  @OneToMany(() => TransactionFee, fee => fee.vendor)
  transactionFees: TransactionFee[];

  @OneToMany(() => Payout, payout => payout.vendor)
  payouts: Payout[];

  @OneToMany(() => ListingPurchase, purchase => purchase.vendor)
  listingPurchases: ListingPurchase[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}