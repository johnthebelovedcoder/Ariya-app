import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Vendor } from './vendor.entity';

@Entity()
export class PortfolioItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'json' }) // Store as JSON array of image URLs
  images: string[];

  @Column({ type: 'json', nullable: true }) // Store additional metadata
  metadata?: any;

  @Column({ default: 0 })
  likes: number;

  @Column({ default: true })
  isActive: boolean;

  // Relations
  @ManyToOne(() => Vendor, vendor => vendor.portfolioItems)
  @JoinColumn({ name: 'vendor_id' })
  vendor: Vendor;

  @Column({ nullable: true })
  vendorId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}