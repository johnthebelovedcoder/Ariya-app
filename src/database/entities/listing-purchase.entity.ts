import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { Vendor } from './vendor.entity';

export enum ListingPurchaseStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  REFUNDED = 'REFUNDED',
  CANCELLED = 'CANCELLED',
}

@Entity()
export class ListingPurchase {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({
    type: 'varchar',
    length: 20,
    default: ListingPurchaseStatus.PENDING,
    enum: Object.values(ListingPurchaseStatus)
  })
  status: ListingPurchaseStatus;

  @Column({ default: false })
  isActive: boolean;

  @Column({ nullable: true })
  vendorListingId?: string; // ID of the listing that was purchased

  @Column({ nullable: true })
  purchaseDate?: Date;

  @Column({ nullable: true })
  startDate?: Date;

  @Column({ nullable: true })
  endDate?: Date;

  @Column({ nullable: true })
  expirationDate?: Date; // When the purchased feature/listing expires

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => User, user => user.listingPurchases)
  user: User;

  @Column({ nullable: true })
  userId: string;

  @ManyToOne(() => Vendor, { nullable: true })
  vendor: Vendor;

  @Column({ nullable: true })
  vendorId: string;
}