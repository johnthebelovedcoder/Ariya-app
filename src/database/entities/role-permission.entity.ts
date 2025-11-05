import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { UserRole } from './user.entity';

export enum Permission {
  USER_READ = 'user:read',
  USER_UPDATE = 'user:update',
  USER_DELETE = 'user:delete',
  EVENT_CREATE = 'event:create',
  EVENT_READ = 'event:read',
  EVENT_UPDATE = 'event:update',
  EVENT_DELETE = 'event:delete',
  BOOKING_CREATE = 'booking:create',
  BOOKING_READ = 'booking:read',
  BOOKING_UPDATE = 'booking:update',
  BOOKING_DELETE = 'booking:delete',
  VENDOR_CREATE = 'vendor:create',
  VENDOR_READ = 'vendor:read',
  VENDOR_UPDATE = 'vendor:update',
  VENDOR_DELETE = 'vendor:delete',
  PAYMENT_PROCESS = 'payment:process',
  PAYMENT_READ = 'payment:read',
  REVIEW_CREATE = 'review:create',
  REVIEW_READ = 'review:read',
  REVIEW_UPDATE = 'review:update',
  REVIEW_DELETE = 'review:delete',
  ADMIN_DASHBOARD = 'admin:dashboard',
  ADMIN_USER_MANAGEMENT = 'admin:user_management',
  ADMIN_VENDOR_MANAGEMENT = 'admin:vendor_management',
  ADMIN_CONTENT_MODERATION = 'admin:content_moderation',
  ADMIN_ANALYTICS = 'admin:analytics',
  GUEST_BROWSE = 'guest:browse',
  GUEST_REGISTER = 'guest:register',
  NOTIFICATION_READ = 'notification:read',
  NOTIFICATION_SEND = 'notification:send',
}

@Entity()
export class RolePermission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: UserRole })
  role: UserRole;

  @Column({ type: 'enum', enum: Permission })
  permission: Permission;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}