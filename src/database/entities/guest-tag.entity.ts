import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Guest } from './guest.entity';

@Entity()
export class GuestTag {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ type: 'json', nullable: true }) // Additional styling or categorization options
  options?: any;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => Guest, guest => guest.tags)
  guest: Guest;

  @Column({ nullable: true })
  guestId: string;
}