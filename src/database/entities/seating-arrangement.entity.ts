import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Event } from './event.entity';
import { Guest } from './guest.entity';

export enum SeatingStatus {
  ASSIGNED = 'ASSIGNED',
  AVAILABLE = 'AVAILABLE',
  RESERVED = 'RESERVED',
}

@Entity()
export class SeatingArrangement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  tableName: string; // Name of the table (e.g. "Table 1", "VIP Table", etc.)

  @Column({ default: 10 }) // Default 10 seats per table
  capacity: number;

  @Column({ type: 'json' }) // Store seat layout as JSON
  layout: {
    seats: {
      id: string;
      position: { x: number; y: number };
      status: SeatingStatus;
      guestId?: string; // If assigned to a guest
      guestName?: string; // Guest name for display
      specialRequirements?: string; // Dietary restrictions, etc.
    }[];
  };

  @Column({ type: 'json', nullable: true }) // Store additional metadata about table position
  position?: {
    x: number;
    y: number;
    rotation?: number;
  };

  @Column({ default: 'ROUND' }) // ROUND, RECTANGLE, etc.
  shape: string;

  @Column({ type: 'text', default: 'AVAILABLE' }) // Changed from enum to text for SQLite compatibility
  status: SeatingStatus;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  // Relations
  @ManyToOne(() => Event, event => event.seatingArrangements)
  @JoinColumn({ name: 'event_id' })
  event: Event;

  @Column({ nullable: true })
  eventId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}