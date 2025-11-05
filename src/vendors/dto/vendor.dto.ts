import { IsString, IsEnum, IsNumber, IsOptional, IsBoolean, IsEmail, IsUrl, ValidateNested, IsArray, IsDate, IsObject } from 'class-validator';
import { VendorCategory } from '../../database/entities/vendor.entity';
import { Type } from 'class-transformer';

export class CreateVendorDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(VendorCategory)
  category: VendorCategory;

  @IsString()
  @IsOptional()
  servicesOffered?: string;

  @IsOptional()
  portfolio?: any;

  @IsNumber()
  @IsOptional()
  startingPrice?: number;

  @IsEmail()
  @IsOptional()
  contactEmail?: string;

  @IsString()
  @IsOptional()
  contactPhone?: string;

  @IsUrl()
  @IsOptional()
  website?: string;

  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @IsOptional()
  availability?: any;
}

export class UpdateVendorDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(VendorCategory)
  @IsOptional()
  category?: VendorCategory;

  @IsString()
  @IsOptional()
  servicesOffered?: string;

  @IsOptional()
  portfolio?: any;

  @IsNumber()
  @IsOptional()
  startingPrice?: number;

  @IsEmail()
  @IsOptional()
  contactEmail?: string;

  @IsString()
  @IsOptional()
  contactPhone?: string;

  @IsUrl()
  @IsOptional()
  website?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @IsOptional()
  availability?: any;
}

export class SearchVendorsDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(VendorCategory)
  category?: VendorCategory;

  @IsOptional()
  @IsNumber()
  minPrice?: number;

  @IsOptional()
  @IsNumber()
  maxPrice?: number;

  @IsOptional()
  @IsNumber()
  minRating?: number;
}

// Portfolio-related DTOs
export class CreatePortfolioItemDto {
  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsString({ each: true })
  images: string[]; // URLs of portfolio images

  @IsOptional()
  @IsObject()
  metadata?: any;
}

export class UpdatePortfolioItemDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  images?: string[];

  @IsOptional()
  @IsObject()
  metadata?: any;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

// Availability-related DTOs
export enum AvailabilityStatus {
  AVAILABLE = 'AVAILABLE',
  UNAVAILABLE = 'UNAVAILABLE',
  BOOKED = 'BOOKED',
  MAINTENANCE = 'MAINTENANCE',
}

export class CreateAvailabilityDto {
  @IsDate()
  @Type(() => Date)
  date: Date;

  @IsArray()
  timeSlots: {
    startTime: string; // e.g. "09:00"
    endTime: string; // e.g. "10:00"
    status?: AvailabilityStatus;
  }[];

  @IsEnum(AvailabilityStatus)
  @IsOptional()
  overallStatus?: AvailabilityStatus;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsBoolean()
  @IsOptional()
  isRecurring?: boolean;
}

export class UpdateAvailabilityDto {
  @IsArray()
  @IsOptional()
  timeSlots?: {
    startTime: string; // e.g. "09:00"
    endTime: string; // e.g. "10:00"
    status?: AvailabilityStatus;
  }[];

  @IsEnum(AvailabilityStatus)
  @IsOptional()
  overallStatus?: AvailabilityStatus;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsBoolean()
  @IsOptional()
  isRecurring?: boolean;
}

export class AvailabilityFilterDto {
  @IsDate()
  @Type(() => Date)
  @IsOptional()
  startDate?: Date;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  endDate?: Date;

  @IsEnum(AvailabilityStatus)
  @IsOptional()
  status?: AvailabilityStatus;
}

// Service Category DTOs
export class CreateServiceCategoryDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(VendorCategory)
  baseCategory: VendorCategory;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class UpdateServiceCategoryDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

// Vendor Analytics DTO
export class VendorAnalyticsDto {
  @IsString()
  vendorId: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  startDate?: Date;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  endDate?: Date;
}