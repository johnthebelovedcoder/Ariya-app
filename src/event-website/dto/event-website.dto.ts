import { IsString, IsUUID, IsBoolean, IsOptional, IsEmail, IsEnum, ValidateNested, IsNumber, IsArray, IsUrl, IsDecimal } from 'class-validator';
import { GuestStatus } from '../../database/entities/guest.entity';
import { RegistryItemType, RegistryItemStatus } from '../../database/entities/registry-item.entity';
import { ContributionStatus, ContributionType } from '../../database/entities/registry-contribution.entity';
import { Type } from 'class-transformer';

export class CreateEventWebsiteDto {
  @IsString()
  subdomain: string;

  @IsString()
  @IsOptional()
  customDomain?: string;

  @IsString()
  @IsOptional()
  theme?: string;

  @IsOptional()
  customizationOptions?: any;

  @IsString()
  @IsOptional()
  aboutContent?: string;

  @IsArray()
  @IsOptional()
  photoGallery?: any[];

  @IsBoolean()
  @IsOptional()
  isPremium?: boolean;

  @IsOptional()
  registryItems?: any;

  @IsBoolean()
  @IsOptional()
  guestRsvpEnabled?: boolean;

  @IsBoolean()
  @IsOptional()
  giftRegistryEnabled?: boolean;

  @IsBoolean()
  @IsOptional()
  cashFundEnabled?: boolean;
}

export class UpdateEventWebsiteDto {
  @IsString()
  @IsOptional()
  customDomain?: string;

  @IsString()
  @IsOptional()
  theme?: string;

  @IsOptional()
  customizationOptions?: any;

  @IsString()
  @IsOptional()
  aboutContent?: string;

  @IsArray()
  @IsOptional()
  photoGallery?: any[];

  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;

  @IsBoolean()
  @IsOptional()
  isPremium?: boolean;

  @IsOptional()
  registryItems?: any;

  @IsBoolean()
  @IsOptional()
  guestRsvpEnabled?: boolean;

  @IsBoolean()
  @IsOptional()
  giftRegistryEnabled?: boolean;

  @IsBoolean()
  @IsOptional()
  cashFundEnabled?: boolean;
}

export class CreateGuestDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsEnum(GuestStatus)
  @IsOptional()
  status?: GuestStatus;

  @IsNumber()
  @IsOptional()
  plusOnes?: number;

  @IsOptional()
  dietaryRestrictions?: any;

  @IsOptional()
  additionalInfo?: any;

  @IsUUID()
  eventId: string;
}

export class UpdateGuestDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsEnum(GuestStatus)
  @IsOptional()
  status?: GuestStatus;

  @IsNumber()
  @IsOptional()
  plusOnes?: number;

  @IsOptional()
  dietaryRestrictions?: any;

  @IsOptional()
  additionalInfo?: any;

  @IsBoolean()
  @IsOptional()
  hasResponded?: boolean;

  @IsOptional()
  rsvpDate?: Date;
}

export class SearchGuestsDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsUUID()
  eventId?: string;

  @IsOptional()
  @IsEnum(GuestStatus)
  status?: GuestStatus;
}

// Registry Item DTOs
export class CreateRegistryItemDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  price?: number;

  @IsEnum(RegistryItemType)
  type: RegistryItemType;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsNumber()
  @IsOptional()
  quantity?: number;

  @IsUUID()
  eventId: string;

  @IsOptional()
  metadata?: any;
}

export class UpdateRegistryItemDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  price?: number;

  @IsEnum(RegistryItemType)
  @IsOptional()
  type?: RegistryItemType;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsNumber()
  @IsOptional()
  quantity?: number;

  @IsEnum(RegistryItemStatus)
  @IsOptional()
  status?: RegistryItemStatus;

  @IsOptional()
  metadata?: any;
}

export class SearchRegistryItemsDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(RegistryItemType)
  type?: RegistryItemType;

  @IsOptional()
  @IsEnum(RegistryItemStatus)
  status?: RegistryItemStatus;

  @IsOptional()
  @IsUUID()
  eventId?: string;

  @IsUUID()
  @IsOptional()
  registryItemId?: string;
}

// Registry Contribution DTOs
export class CreateRegistryContributionDto {
  @IsEnum(ContributionType)
  type: ContributionType;

  @IsDecimal()
  amount: number;

  @IsString()
  @IsOptional()
  message?: string;

  @IsString()
  @IsOptional()
  contributorName?: string;

  @IsEmail()
  @IsOptional()
  contributorEmail?: string;

  @IsUUID()
  @IsOptional()
  registryItemId?: string; // For specific item contributions

  @IsUUID()
  eventId: string; // For cash funds or donations

  @IsOptional()
  paymentDetails?: any;
}

export class UpdateRegistryContributionDto {
  @IsEnum(ContributionStatus)
  @IsOptional()
  status?: ContributionStatus;

  @IsString()
  @IsOptional()
  message?: string;

  @IsOptional()
  paymentDetails?: any;
}

export class ReserveRegistryItemDto {
  @IsUUID()
  registryItemId: string;

  @IsNumber()
  quantity: number;

  @IsString()
  @IsOptional()
  name?: string;

  @IsEmail()
  @IsOptional()
  email?: string;
}