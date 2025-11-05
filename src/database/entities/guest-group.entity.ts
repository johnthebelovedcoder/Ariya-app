import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Event } from './event.entity';
import { Guest } from './guest.entity';

@Entity()
export class GuestGroup {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => Event, event => event.guestGroups)
  event: Event;

  @Column({ nullable: true })
  eventId: string;

  @OneToMany(() => Guest, guest => guest.group)
  guests: Guest[];
}