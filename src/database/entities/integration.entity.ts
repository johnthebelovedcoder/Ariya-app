import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

export enum IntegrationType {
  GOOGLE_CALENDAR = 'GOOGLE_CALENDAR',
  OUTLOOK_CALENDAR = 'OUTLOOK_CALENDAR',
  SLACK = 'SLACK',
  ZOOM = 'ZOOM',
  MAILCHIMP = 'MAILCHIMP',
  STRIPE = 'STRIPE',
  PAYSTACK = 'PAYSTACK',
}

export enum IntegrationStatus {
  CONNECTED = 'CONNECTED',
  DISCONNECTED = 'DISCONNECTED',
  ERROR = 'ERROR',
}

@Entity()
export class Integration {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' }) // Changed from enum to text for SQLite compatibility
  type: IntegrationType;

  @Column({ type: 'text', default: 'DISCONNECTED' }) // Changed from enum to text for SQLite compatibility
  status: IntegrationStatus;

  @Column({ type: 'json' }) // Store encrypted credentials
  credentials: any;

  @Column({ type: 'json', nullable: true }) // Store additional metadata
  metadata?: any;

  @Column({ nullable: true }) // When the integration was connected
  connectedAt?: Date;

  @Column({ nullable: true }) // When the integration was disconnected
  disconnectedAt?: Date;

  @Column({ nullable: true }) // When the last sync occurred
  lastSync?: Date;

  @Column({ nullable: true }) // Last error message, if any
  lastError?: string;

  // Relations
  @ManyToOne(() => User, user => user.integrations)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: true })
  userId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}