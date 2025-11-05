import { IsString, IsUUID, IsEnum, IsOptional, IsBoolean, IsEmail, IsNumber } from 'class-validator';
import { UserRole } from '../../database/entities/user.entity';

export class AdminUpdateUserDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsBoolean()
  @IsOptional()
  isVerified?: boolean;

  @IsBoolean()
  @IsOptional()
  isSuspended?: boolean;
}

export class AdminUpdateVendorDto {
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;
}

export class AdminUpdateBookingDto {
  @IsString() // Using string since BookingStatus is an enum
  @IsOptional()
  status?: string;
}

export class AdminAnalyticsQueryDto {
  @IsString()
  @IsOptional()
  startDate?: string;

  @IsString()
  @IsOptional()
  endDate?: string;

  @IsString()
  @IsOptional()
  granularity?: 'day' | 'week' | 'month';
}

export class AdminSearchDto {
  @IsString()
  @IsOptional()
  searchTerm?: string;

  @IsNumber()
  @IsOptional()
  page?: number = 1;

  @IsNumber()
  @IsOptional()
  limit?: number = 10;
}