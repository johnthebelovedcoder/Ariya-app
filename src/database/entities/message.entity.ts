import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { User } from './user.entity';

export enum MessageStatus {
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  READ = 'READ',
}

@Entity()
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  content: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: MessageStatus.SENT,
    enum: Object.values(MessageStatus)
  })
  status: MessageStatus;

  @Column({ default: false })
  isRead: boolean;

  @Column({ nullable: true })
  parentId: string; // For threading

  @Column({ type: 'json', nullable: true }) // Store file information as JSON
  attachments?: any[];

  @Column({ default: false })
  isDeleted: boolean; // For soft delete

  @Column({ default: false })
  isEdited: boolean; // For tracking if message was edited

  @Column({ nullable: true })
  eventId?: string; // Optional relation to event

  // Relations
  @ManyToOne(() => User, user => user.sentMessages)
  @JoinColumn({ name: 'sender_id' })
  sender: User;

  @Column({ nullable: true })
  senderId: string;

  @ManyToOne(() => User, user => user.receivedMessages)
  @JoinColumn({ name: 'receiver_id' })
  receiver: User;

  @Column({ nullable: true })
  receiverId: string;

  // Self-referencing relation for threading
  @ManyToOne(() => Message, message => message.children)
  @JoinColumn({ name: 'parent_id' })
  parent?: Message;

  @OneToMany(() => Message, message => message.parent)
  children: Message[];

  // Relation to conversation
  @Column({ nullable: true })
  conversationId?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}