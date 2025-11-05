import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

@Entity()
export class Conversation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'json' }) // Store participants as JSON array containing user details
  participants: {
    userId: string;
    role: string; // 'sender' or 'receiver'
    joinedAt: Date;
    leftAt?: Date;
  }[];

  @Column({ type: 'varchar', length: 255, nullable: true }) // E.g., 'Booking inquiry', 'General chat'
  title?: string;

  @Column({ default: true }) // Whether the conversation is active
  isActive: boolean;

  @Column({ default: false }) // Whether the conversation is archived
  isArchived: boolean;

  @Column({ type: 'varchar', nullable: true }) // Last message preview
  lastMessagePreview?: string;

  @Column({ type: 'timestamp', nullable: true }) // Last activity timestamp
  lastActivityAt?: Date;

  @Column({ default: 0 }) // Number of unread messages for the current user
  unreadCount: number;

  @Column({ type: 'uuid', nullable: true }) // ID of the last message in the conversation
  lastMessageId?: string;

  // Relations


  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}