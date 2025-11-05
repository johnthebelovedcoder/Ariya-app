import { IsEmail, IsString, IsNumber, IsOptional, IsEnum, IsBoolean, IsDateString } from 'class-validator';
import { PaymentMethod, PaymentStatus } from '../../database/entities/payment.entity';

export class InitializePaymentDto {
  @IsEmail()
  email: string;

  @IsNumber()
  amount: number; // Amount in naira

  @IsString()
  @IsOptional()
  reference?: string;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsString()
  @IsOptional()
  callback_url?: string;

  @IsOptional()
  metadata?: any;
}

export class VerifyPaymentDto {
  @IsString()
  reference: string;
}

export class CreateRefundDto {
  @IsString()
  paymentId: string;

  @IsNumber()
  @IsOptional()
  amount?: number; // Optional - if not provided, refund full amount

  @IsString()
  @IsOptional()
  reason?: string;

  @IsString()
  @IsOptional()
  customerNote?: string;
}

export class ProcessPaymentWebhookDto {
  @IsString()
  event: string;

  @IsOptional()
  data: any;
}

export class GetPaymentDto {
  @IsString()
  id: string;
}

export class GetPaymentByBookingDto {
  @IsString()
  bookingId: string;
}

export class PaymentResponseDto {
  id: string;
  status: PaymentStatus;
  method: PaymentMethod;
  amount: number;
  customerFee: number;
  vendorCommission: number;
  platformRevenue: number;
  transactionId?: string;
  isRefunded: boolean;
  refundedAt?: Date;
  completedAt?: Date;
  failedAt?: Date;
  userId: string;
  bookingId: string;
  vendorId: string;
  createdAt: Date;
  updatedAt: Date;
}