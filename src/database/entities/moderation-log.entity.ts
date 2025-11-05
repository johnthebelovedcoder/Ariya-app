import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

export enum ModerationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
}

export enum ContentType {
  MESSAGE = 'MESSAGE',
  VENDOR_PROFILE = 'VENDOR_PROFILE',
  EVENT_INFO = 'EVENT_INFO',
  EVENT_WEBSITE = 'EVENT_WEBSITE',
  REVIEW = 'REVIEW',
  IMAGE = 'IMAGE',
}

@Entity()
export class ModerationLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: ContentType })
  contentType: ContentType;

  @Column({ type: 'uuid' }) // ID of the content being moderated
  contentId: string;

  @Column({ type: 'text' }) // The actual content being moderated
  content: string;

  @Column({ type: 'enum', enum: ModerationStatus, default: ModerationStatus.PENDING })
  status: ModerationStatus;

  @Column({ type: 'text', nullable: true }) // Reason for rejection or notes
  notes?: string;

  @Column({ type: 'json', nullable: true }) // Store additional metadata
  metadata?: any;

  // Relations
  @ManyToOne(() => User, user => user.moderationLogs)
  @JoinColumn({ name: 'moderator_id' })
  moderator?: User;

  @Column({ nullable: true })
  moderatorId?: string;

  @ManyToOne(() => User, user => user.contentForModeration)
  @JoinColumn({ name: 'submitted_by' })
  submittedBy: User;

  @Column({ nullable: true })
  submittedById: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}