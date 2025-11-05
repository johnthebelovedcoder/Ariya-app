import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, OneToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { Booking } from './booking.entity';
import { Guest } from './guest.entity';
import { GuestGroup } from './guest-group.entity';
import { EventWebsite } from './event-website.entity';
import { RegistryItem } from './registry-item.entity';
import { SeatingArrangement } from './seating-arrangement.entity';
import { BudgetItem } from './budget-item.entity';
import { EventChecklistItem } from './event-checklist-item.entity';

export enum EventType {
  WEDDING = 'WEDDING',
  BIRTHDAY = 'BIRTHDAY',
  CORPORATE = 'CORPORATE',
  CONCERT = 'CONCERT',
  CONFERENCE = 'CONFERENCE',
  FESTIVAL = 'FESTIVAL',
  OTHER = 'OTHER',
}

@Entity()
export class Event {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'text' }) // Changed from enum to text for SQLite compatibility
  type: EventType;

  @Column()
  date: Date;

  @Column()
  location: string;

  @Column({ default: 0 })
  budget: number;

  @Column({ type: 'json', nullable: true }) // Store as JSON object
  guestList?: any;

  @Column({ type: 'json', nullable: true }) // Store as JSON object
  eventTasks?: any;

  @Column({ default: false })
  isCompleted: boolean;

  @Column({ default: false })
  isPublic: boolean;

  @ManyToOne(() => User, user => user.events)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: true })
  userId: string;

  @OneToMany(() => Booking, booking => booking.event)
  bookings: Booking[];

  @OneToMany(() => Guest, guest => guest.event)
  guests: Guest[];

  @OneToMany(() => GuestGroup, group => group.event)
  guestGroups: GuestGroup[];

  @OneToOne(() => EventWebsite, website => website.event)
  website: EventWebsite;

  @OneToMany(() => RegistryItem, registryItem => registryItem.event)
  registryItems: RegistryItem[];

  @OneToMany(() => SeatingArrangement, seating => seating.event)
  seatingArrangements: SeatingArrangement[];

  @OneToMany(() => BudgetItem, budgetItem => budgetItem.event)
  budgetItems: BudgetItem[];

  @OneToMany(() => EventChecklistItem, checklistItem => checklistItem.event)
  checklistItems: EventChecklistItem[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}