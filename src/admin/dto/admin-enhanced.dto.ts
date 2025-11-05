import { 
  IsString, 
  IsUUID, 
  IsEnum, 
  IsOptional, 
  IsBoolean, 
  IsEmail, 
  IsNumber, 
  IsDate, 
  IsArray,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';
import { 
  ModerationStatus, 
  ContentType 
} from '../../database/entities/moderation-log.entity';
import {
  FeeType,
  FeeStatus
} from '../../database/entities/transaction-fee.entity';
import {
  SubscriptionType,
  SubscriptionStatus
} from '../../database/entities/subscription.entity';
import {
  ActivityType
} from '../../database/entities/user-activity-log.entity';

// Content moderation DTOs
export class CreateModerationLogDto {
  @IsEnum(ContentType)
  contentType: ContentType;

  @IsUUID()
  contentId: string;

  @IsString()
  content: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsUUID()
  @IsOptional()
  submittedById?: string;

  @IsOptional()
  metadata?: any;
}

export class UpdateModerationLogDto {
  @IsEnum(ModerationStatus)
  status: ModerationStatus;

  @IsString()
  @IsOptional()
  notes?: string;
}

export class GetModerationLogsDto {
  @IsEnum(ContentType)
  @IsOptional()
  contentType?: ContentType;

  @IsEnum(ModerationStatus)
  @IsOptional()
  status?: ModerationStatus;

  @IsUUID()
  @IsOptional()
  submittedById?: string;

  @IsUUID()
  @IsOptional()
  moderatorId?: string;

  @IsNumber()
  @IsOptional()
  page?: number;

  @IsNumber()
  @IsOptional()
  limit?: number;
}

// Transaction fee DTOs
export class CreateTransactionFeeDto {
  @IsEnum(FeeType)
  type: FeeType;

  @IsNumber()
  amount: number;

  @IsNumber()
  percentage: number;

  @IsNumber()
  @IsOptional()
  amountPaid?: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsUUID()
  @IsOptional()
  userId?: string;

  @IsUUID()
  @IsOptional()
  vendorId?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  dueDate?: Date;

  @IsOptional()
  metadata?: any;
}

export class UpdateTransactionFeeDto {
  @IsEnum(FeeStatus)
  @IsOptional()
  status?: FeeStatus;

  @IsNumber()
  @IsOptional()
  amountPaid?: number;

  @IsBoolean()
  @IsOptional()
  isPaid?: boolean;

  @IsString()
  @IsOptional()
  referenceId?: string;
}

// Subscription DTOs
export class CreateSubscriptionDto {
  @IsEnum(SubscriptionType)
  type: SubscriptionType;

  @IsNumber()
  amount: number;

  @IsString()
  currency: string;

  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @IsDate()
  @Type(() => Date)
  endDate: Date;

  @IsBoolean()
  @IsOptional()
  autoRenew?: boolean;

  @IsUUID()
  userId: string;

  @IsOptional()
  features?: any;
}

export class UpdateSubscriptionDto {
  @IsEnum(SubscriptionStatus)
  @IsOptional()
  status?: SubscriptionStatus;

  @IsBoolean()
  @IsOptional()
  autoRenew?: boolean;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  cancelledAt?: Date;
}

// User activity log DTOs
export class CreateUserActivityLogDto {
  @IsEnum(ActivityType)
  activityType: ActivityType;

  @IsString()
  @IsOptional()
  description?: string;

  @IsOptional()
  details?: any;

  @IsString()
  @IsOptional()
  ipAddress?: string;

  @IsString()
  @IsOptional()
  userAgent?: string;

  @IsString()
  @IsOptional()
  context?: string;
}

export class GetUserActivityLogsDto {
  @IsEnum(ActivityType)
  @IsOptional()
  activityType?: ActivityType;

  @IsUUID()
  @IsOptional()
  userId?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  startDate?: Date;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  endDate?: Date;

  @IsNumber()
  @IsOptional()
  page?: number;

  @IsNumber()
  @IsOptional()
  limit?: number;
}

// Admin dashboard DTO
export class AdminDashboardDto {
  @IsDate()
  @Type(() => Date)
  @IsOptional()
  startDate?: Date;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  endDate?: Date;

  @IsString()
  @IsOptional()
  granularity?: 'day' | 'week' | 'month';
}