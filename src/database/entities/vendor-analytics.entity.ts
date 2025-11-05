import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Vendor } from './vendor.entity';

@Entity()
export class VendorAnalytics {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'json' }) // Store analytics data
  metrics: {
    bookings: {
      total: number;
      monthly: number;
      weekly: number;
    };
    revenue: {
      total: number;
      monthly: number;
      weekly: number;
    };
    engagement: {
      views: number;
      inquiries: number;
      conversionRate: number;
    };
    reviews: {
      averageRating: number;
      totalReviews: number;
    };
    performance: {
      responseTime: number; // Average response time in hours
      bookingRate: number; // Percentage of inquiries that result in bookings
    };
  };

  @Column({ type: 'json', nullable: true }) // Store weekly data for trends
  trends?: any;

  // Relations
  @ManyToOne(() => Vendor, vendor => vendor.analytics)
  @JoinColumn({ name: 'vendor_id' })
  vendor: Vendor;

  @Column({ nullable: true })
  vendorId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}