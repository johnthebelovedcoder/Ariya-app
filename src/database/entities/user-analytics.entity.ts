import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

@Entity()
export class UserAnalytics {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'json' }) // Store analytics data
  metrics: {
    eventsCreated: number;
    eventsCompleted: number;
    vendorsUsed: number;
    totalSpent: number;
    messagesSent: number;
    messagesReceived: number;
    avgResponseTime: number;
    engagementRate: number;
    lastActiveDate: Date;
    activeDays: number;
    mostUsedFeatures: string[];
  };

  @Column({ type: 'json', nullable: true }) // Store weekly/monthly data for trends
  trends?: any;

  @Column({ type: 'json', nullable: true }) // Store insights and recommendations
  insights?: any;

  // Relations
  @ManyToOne(() => User, user => user.analytics)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: true })
  userId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}