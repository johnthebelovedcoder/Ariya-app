import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Vendor } from './vendor.entity';

export enum ReviewCategory {
  SERVICE_QUALITY = 'SERVICE_QUALITY',
  VALUE_FOR_MONEY = 'VALUE_FOR_MONEY',
  PROFESSIONALISM = 'PROFESSIONALISM',
  TIMELINESS = 'TIMELINESS',
  OVERALL_SATISFACTION = 'OVERALL_SATISFACTION',
  CUSTOMER_SERVICE = 'CUSTOMER_SERVICE',
  PRODUCT_QUALITY = 'PRODUCT_QUALITY',
  RELIABILITY = 'RELIABILITY',
}

@Entity()
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'int' })
  rating: number; // 1-5 scale

  @Column({ type: 'text', nullable: true })
  comment?: string;

  @Column({ type: 'text', nullable: true }) // Changed from enum to text for SQLite compatibility
  category?: ReviewCategory;

  @Column({ default: false })
  isVerified: boolean; // Whether the reviewer actually booked with the vendor

  @Column({ type: 'json', nullable: true }) // Store additional information about the review
  reviewDetails?: any;

  @Column({ type: 'text', nullable: true })
  response?: string; // Vendor's response to the review

  @Column({ nullable: true })
  respondedAt?: Date; // When vendor responded to the review

  @Column({ default: 0 })
  helpfulCount: number; // Number of users who found this review helpful

  @Column({ type: 'simple-array', nullable: true }) // Array of user IDs who marked this as helpful
  helpfulByUsers: string[];

  // Relations - using string reference to avoid circular dependency issues
  @Column({ nullable: true })
  userId: string;

  @ManyToOne(() => Vendor, vendor => vendor.reviews, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'vendorId' })
  vendor: Vendor;

  @Column({ nullable: true })
  vendorId: string;

  @Column({ nullable: true })
  bookingId?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}