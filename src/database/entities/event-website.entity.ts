import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn, OneToMany } from 'typeorm';
import { Event } from './event.entity';
import { Guest } from './guest.entity';
import { RegistryItem } from './registry-item.entity';

@Entity()
export class EventWebsite {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  subdomain: string;

  @Column({ nullable: true })
  customDomain?: string;

  @Column({ default: 'default' })
  theme: string;

  @Column({ type: 'json', nullable: true }) // Store as JSON object for customization options
  customizationOptions?: any;

  @Column({ type: 'text', nullable: true })
  aboutContent?: string;

  @Column({ type: 'json', nullable: true }) // Store as JSON array for photo gallery
  photoGallery?: any[];

  @Column({ default: false })
  isPublished: boolean;

  @Column({ default: false })
  isPremium: boolean;

  @Column({ type: 'json', nullable: true }) // Store as JSON object for registry items
  registryItems?: any;

  @Column({ default: false })
  guestRsvpEnabled: boolean;

  @Column({ default: false })
  giftRegistryEnabled: boolean;

  @Column({ default: false })
  cashFundEnabled: boolean;

  // Relations
  @OneToOne(() => Event, event => event.website)
  @JoinColumn()
  event: Event;

  @Column({ nullable: true })
  eventId: string;

  @OneToMany(() => Guest, guest => guest.event)
  guests: Guest[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}