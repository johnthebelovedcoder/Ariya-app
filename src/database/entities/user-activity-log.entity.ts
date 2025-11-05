import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

export enum ActivityType {
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  CREATE_EVENT = 'CREATE_EVENT',
  UPDATE_EVENT = 'UPDATE_EVENT',
  DELETE_EVENT = 'DELETE_EVENT',
  CREATE_VENDOR = 'CREATE_VENDOR',
  UPDATE_VENDOR = 'UPDATE_VENDOR',
  DELETE_VENDOR = 'DELETE_VENDOR',
  BOOK_VENDOR = 'BOOK_VENDOR',
  SEND_MESSAGE = 'SEND_MESSAGE',
  UPDATE_PROFILE = 'UPDATE_PROFILE',
  PAYMENT = 'PAYMENT',
  ADMIN_ACTION = 'ADMIN_ACTION',
}

@Entity()
export class UserActivityLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: ActivityType })
  activityType: ActivityType;

  @Column({ type: 'text', nullable: true }) // Description of the activity
  description?: string;

  @Column({ type: 'json', nullable: true }) // Store additional details about the activity
  details?: any;

  @Column({ type: 'text', nullable: true }) // IP address of the user
  ipAddress?: string;

  @Column({ type: 'text', nullable: true }) // User agent string
  userAgent?: string;

  @Column({ type: 'text', nullable: true }) // Additional context
  context?: string;

  // Relations
  @ManyToOne(() => User, user => user.activityLogs)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: true })
  userId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}