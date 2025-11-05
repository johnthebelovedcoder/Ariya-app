import { 
  IsString, 
  IsUUID, 
  IsEnum, 
  IsNumber, 
  IsOptional, 
  IsBoolean, 
  IsDate,
  ValidateNested,
  IsUrl 
} from 'class-validator';
import { Type } from 'class-transformer';
import { 
  ListingPurchaseStatus
} from '../../database/entities/listing-purchase.entity';
import {
  PayoutStatus
} from '../../database/entities/payout.entity';

// Payout DTOs
export class CreatePayoutDto {
  @IsNumber()
  amount: number;

  @IsString()
  @IsOptional()
  destination?: string; // Bank account details, wallet, etc.

  @IsString()
  @IsOptional()
  description?: string;

  @IsUUID()
  vendorId: string;
}

export class UpdatePayoutDto {
  @IsEnum(PayoutStatus)
  @IsOptional()
  status?: PayoutStatus;

  @IsString()
  @IsOptional()
  payoutId?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  processedAt?: Date;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  failedAt?: Date;

  @IsString()
  @IsOptional()
  failureReason?: string;

  @IsOptional()
  processorData?: any;
}

// Listing purchase DTOs
export class CreateListingPurchaseDto {
  @IsEnum(ListingPurchaseStatus)
  status: ListingPurchaseStatus;

  @IsNumber()
  amount: number;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @IsDate()
  @Type(() => Date)
  endDate: Date;

  @IsUUID()
  vendorId: string;

  @IsOptional()
  details?: any;
}

export class UpdateListingPurchaseDto {
  @IsEnum(ListingPurchaseStatus)
  @IsOptional()
  status?: ListingPurchaseStatus;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsOptional()
  details?: any;
}

// Subscription purchase DTOs
export class PurchaseSubscriptionDto {
  @IsUUID()
  planId: string; // ID of the subscription plan

  @IsString()
  @IsOptional()
  paymentMethod?: string;

  @IsBoolean()
  @IsOptional()
  autoRenew?: boolean;
}

// Vendor feature purchase DTOs
export class PurchaseVendorFeatureDto {
  @IsString()
  featureType: string; // e.g., 'premium_listing', 'featured', 'sponsored'

  @IsNumber()
  amount: number;

  @IsUUID()
  vendorId: string;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  duration?: Date; // When the feature expires
}

// Payment verification DTOs
export class VerifyPaymentDto {
  @IsString()
  transactionId: string;

  @IsString()
  @IsOptional()
  provider?: string; // 'paystack', 'stripe', 'paypal', etc.
}

// Payment webhook DTOs
export class PaymentWebhookDto {
  @IsString()
  event: string; // The event type from the payment provider

  @IsOptional()
  data: any; // The webhook payload data
}