import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Event } from './event.entity';
import { GuestGroup } from './guest-group.entity';
import { GuestTag } from './guest-tag.entity';
import { RegistryContribution } from './registry-contribution.entity';

export enum GuestStatus {
  INVITED = 'INVITED',
  CONFIRMED = 'CONFIRMED',
  DECLINED = 'DECLINED',
  ATTENDED = 'ATTENDED',
}

@Entity()
export class Guest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ type: 'text', default: 'INVITED' }) // Changed from enum to text for SQLite compatibility
  status: GuestStatus;

  @Column({ default: 0 })
  plusOnes: number;

  @Column({ type: 'json', nullable: true }) // Store as JSON object for additional details
  dietaryRestrictions?: any;

  @Column({ type: 'json', nullable: true }) // Store as JSON object for additional details
  additionalInfo?: any;

  @Column({ default: false })
  hasResponded: boolean;

  @Column({ nullable: true })
  rsvpDate?: Date;

  // Relations
  @ManyToOne(() => Event, event => event.guests)
  @JoinColumn({ name: 'event_id' })
  event: Event;

  @Column({ nullable: true })
  eventId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => GuestGroup, group => group.guests, { nullable: true })
  group?: GuestGroup;

  @Column({ nullable: true })
  groupId?: string;

  @OneToMany(() => GuestTag, tag => tag.guest)
  tags: GuestTag[];

  @OneToMany(() => RegistryContribution, contribution => contribution.guest)
  contributions: RegistryContribution[];
}