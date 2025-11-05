import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

@Entity()
export class EventTemplate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'json' }) // Store template configuration as JSON
  configuration: any;

  @Column({ type: 'json', nullable: true }) // Store layout and design options
  designOptions?: any;

  @Column({ default: false })
  isPublic: boolean; // Whether this template is available to other users

  @Column({ default: false })
  isPremium: boolean; // Whether this is a premium template

  @Column({ default: 0 })
  usageCount: number; // How many times this template has been used

  // Relations
  @ManyToOne(() => User, user => user.eventTemplates)
  @JoinColumn({ name: 'created_by' })
  createdBy: User;

  @Column({ nullable: true })
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}