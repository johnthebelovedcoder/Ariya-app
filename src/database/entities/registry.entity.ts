import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { Event } from './event.entity';
import { RegistryItem } from './registry-item.entity';

@Entity()
export class Registry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string; // Name for the registry, probably derived from event name

  @Column({ type: 'json', nullable: true }) // Store registry design settings as JSON
  design?: {
    theme?: string;
    colors?: {
      primary?: string;
      secondary?: string;
    };
    fontFamily?: string;
  };

  @Column({ type: 'json', nullable: true }) // Store registry settings as JSON
  settings?: {
    allowCashGifts?: boolean;
    cashGiftInstructions?: string;
    allowHoneymoonFund?: boolean;
    honeymoonFundUrl?: string;
    allowCharityDonations?: boolean;
    charityOptions?: Array<{
      name: string;
      description: string;
      url: string;
    }>;
    messageToGuests?: string;
  };

  @Column({ default: true }) // Whether the registry is active
  isActive: boolean;

  @Column({ default: false }) // Whether the registry is shared/visible
  isPublished: boolean;

  @Column({ default: false }) // Whether the registry is locked from further edits
  isLocked: boolean;

  // Relations
  @ManyToOne(() => User, user => user.events) // The user who owns the event this registry is for
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: true })
  userId: string;

  @ManyToOne(() => Event, event => event.registryItems) // The event this registry is for
  @JoinColumn({ name: 'event_id' })
  event: Event;

  @Column({ nullable: true })
  eventId: string;

  @OneToMany(() => RegistryItem, registryItem => registryItem.registry)
  items: RegistryItem[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}