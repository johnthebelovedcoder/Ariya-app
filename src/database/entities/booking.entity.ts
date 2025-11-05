import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn, Index } from 'typeorm';
import { User } from './user.entity';
import { Event } from './event.entity';
import { Vendor } from './vendor.entity';
import { Payment } from './payment.entity';

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

@Entity()
@Index(['status']) // Index on booking status for filtering
@Index(['userId']) // Index on user ID for user-specific queries
@Index(['vendorId']) // Index on vendor ID for vendor-specific queries
@Index(['eventId']) // Index on event ID for event-specific queries
@Index(['bookingDate']) // Index on booking date for time-based queries
@Index(['createdAt']) // Index on creation date for chronological queries
@Index(['status', 'userId']) // Composite index for common query pattern
@Index(['status', 'vendorId']) // Composite index for vendor status queries
export class Booking {
  @PrimaryGeneratedColumn('uuid')
  @Index() // Index primary key by default
  id: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: BookingStatus.PENDING,
    enum: Object.values(BookingStatus)
  })
  @Index() // Index on status for filtering
  status: BookingStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'json', nullable: true }) // Store as JSON object for additional details
  details?: any;

  @Column({ type: 'datetime' })
  @Index() // Index on booking date for time-based queries
  bookingDate: Date;

  @Column({ type: 'datetime', nullable: true })
  @Index() // Index on confirmed date for status tracking
  confirmedAt?: Date;

  @Column({ type: 'datetime', nullable: true })
  @Index() // Index on completion date
  completedAt?: Date;

  @Column({ type: 'datetime', nullable: true })
  @Index() // Index on cancellation date
  cancelledAt?: Date;

  // Relations
  @ManyToOne(() => User, user => user.bookings)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: true })
  @Index() // Index on user ID for joins and filtering
  userId: string;

  @ManyToOne(() => Event, event => event.bookings)
  @JoinColumn({ name: 'event_id' })
  event: Event;

  @Column({ nullable: true })
  @Index() // Index on event ID for joins and filtering
  eventId: string;

  @ManyToOne(() => Vendor, vendor => vendor.bookings)
  @JoinColumn({ name: 'vendor_id' })
  vendor: Vendor;

  @Column({ nullable: true })
  @Index() // Index on vendor ID for joins and filtering
  vendorId: string;

  @OneToMany(() => Payment, payment => payment.booking)
  payments: Payment[];

  @CreateDateColumn()
  @Index() // Index on creation date
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}