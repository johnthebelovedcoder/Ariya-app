import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Event } from './event.entity';

export enum BudgetItemType {
  VENUE = 'VENUE',
  CATERING = 'CATERING',
  DECORATION = 'DECORATION',
  ENTERTAINMENT = 'ENTERTAINMENT',
  PHOTOGRAPHY = 'PHOTOGRAPHY',
  TRANSPORTATION = 'TRANSPORTATION',
  OTHER = 'OTHER',
}

export enum BudgetItemStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
}

@Entity()
export class BudgetItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'text' }) // Changed from enum to text for SQLite compatibility
  type: BudgetItemType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  paidAmount: number;

  @Column({ type: 'text', default: 'PENDING' }) // Changed from enum to text for SQLite compatibility
  status: BudgetItemStatus;

  @Column({ nullable: true })
  vendorId?: string; // If associated with a vendor

  @Column({ nullable: true })
  dueDate?: Date; // When payment is due

  @Column({ default: false })
  isPaid: boolean;

  @Column({ type: 'json', nullable: true }) // Store payment schedule if needed
  paymentSchedule?: any;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  // Relations
  @ManyToOne(() => Event, event => event.budgetItems)
  @JoinColumn({ name: 'event_id' })
  event: Event;

  @Column({ nullable: true })
  eventId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}