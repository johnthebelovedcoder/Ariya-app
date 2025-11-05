import { IsString, IsEmail, IsOptional, IsEnum, IsBoolean, IsArray, ValidateNested, IsObject } from 'class-validator';
import { Type } from 'class-transformer';
import { UserRole } from '../../database/entities/user.entity';

// Event template DTOs
export class CreateEventTemplateDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsObject()
  configuration: any;

  @IsObject()
  @IsOptional()
  designOptions?: any;

  @IsBoolean()
  @IsOptional()
  isPublic?: boolean;

  @IsBoolean()
  @IsOptional()
  isPremium?: boolean;
}

export class UpdateEventTemplateDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsObject()
  @IsOptional()
  configuration?: any;

  @IsObject()
  @IsOptional()
  designOptions?: any;

  @IsBoolean()
  @IsOptional()
  isPublic?: boolean;

  @IsBoolean()
  @IsOptional()
  isPremium?: boolean;
}

export class UseEventTemplateDto {
  @IsString()
  templateId: string;

  @IsString()
  @IsOptional()
  eventName?: string; // Optional name for the new event
}

// User analytics DTOs
export class GetUserAnalyticsDto {
  @IsString()
  @IsOptional()
  userId?: string; // If not provided, will use current user's ID

  @IsString()
  @IsOptional()
  dateRange?: 'week' | 'month' | 'quarter' | 'year';
}

// User profile DTOs
export class UpdateUserProfileDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  bio?: string;

  @IsString()
  @IsOptional()
  location?: string;

  @IsString()
  @IsOptional()
  website?: string;

  @IsString()
  @IsOptional()
  profilePicture?: string;

  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @IsObject()
  @IsOptional()
  preferences?: any;

  @IsObject()
  @IsOptional()
  socialLinks?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
}

// Social login DTOs
export class SocialLoginDto {
  @IsString()
  provider: string; // 'google', 'facebook', etc.

  @IsString()
  providerId: string;

  @IsString()
  email: string;

  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  profilePicture?: string;
}

// Event import/export DTOs
export class ExportEventDto {
  @IsString()
  eventId: string;

  @IsString()
  @IsOptional()
  format?: 'json' | 'csv' | 'pdf'; // Default to JSON
}

export class ImportEventDto {
  @IsString()
  @IsOptional()
  source?: string; // URL or base64 encoded data

  @IsObject()
  @IsOptional()
  eventData?: any; // In case the event data is provided directly

  @IsString()
  @IsOptional()
  format?: 'json' | 'csv'; // Default to JSON
}