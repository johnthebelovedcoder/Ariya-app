import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Event } from './event.entity';

export enum ChecklistItemStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

@Entity()
export class EventChecklistItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'text', default: 'PENDING' }) // Changed from enum to text for SQLite compatibility
  status: ChecklistItemStatus;

  @Column({ nullable: true })
  assignedTo?: string; // UserId of person assigned to this task

  @Column({ nullable: true })
  dueDate?: Date;

  @Column({ default: false })
  isUrgent: boolean;

  @Column({ default: 0 })
  priority: number; // 1-5 priority level

  @Column({ type: 'json', nullable: true }) // Store additional metadata
  metadata?: any;

  // Relations
  @ManyToOne(() => Event, event => event.checklistItems)
  @JoinColumn({ name: 'event_id' })
  event: Event;

  @Column({ nullable: true })
  eventId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}