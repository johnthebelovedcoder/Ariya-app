import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Vendor } from './vendor.entity';

export enum AvailabilityStatus {
  AVAILABLE = 'AVAILABLE',
  UNAVAILABLE = 'UNAVAILABLE',
  BOOKED = 'BOOKED',
  MAINTENANCE = 'MAINTENANCE',
}

@Entity()
export class VendorAvailability {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'datetime' })
  date: Date;

  @Column({ type: 'json' }) // Store time slots as JSON array
  timeSlots: {
    startTime: string; // e.g. "09:00"
    endTime: string; // e.g. "10:00"
    status: AvailabilityStatus;
    bookingId?: string;
    metadata?: any;
  }[];

  @Column({ 
    type: 'varchar', 
    length: 20, 
    default: AvailabilityStatus.AVAILABLE,
    enum: Object.values(AvailabilityStatus)
  })
  overallStatus: AvailabilityStatus;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ default: true })
  isRecurring: boolean; // For weekly recurring availability

  // Relations
  @ManyToOne(() => Vendor, vendor => vendor.availabilities)
  @JoinColumn({ name: 'vendor_id' })
  vendor: Vendor;

  @Column({ nullable: true })
  vendorId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}