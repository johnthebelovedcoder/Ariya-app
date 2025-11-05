import { IsString, IsUUID, IsEnum, IsNumber, IsOptional, IsBoolean, ValidateNested } from 'class-validator';
import { PaymentMethod, PaymentStatus } from '../../database/entities/payment.entity';
import { Type } from 'class-transformer';

export class CreatePaymentDto {
  @IsUUID()
  bookingId: string;

  @IsNumber()
  amount: number;

  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @IsString()
  @IsOptional()
  transactionId?: string;

  @IsOptional()
  paymentDetails?: any;
}

export class UpdatePaymentDto {
  @IsEnum(PaymentStatus)
  @IsOptional()
  status?: PaymentStatus;

  @IsString()
  @IsOptional()
  transactionId?: string;

  @IsBoolean()
  @IsOptional()
  isRefunded?: boolean;
}

export class ProcessPaymentDto {
  @IsUUID()
  bookingId: string;

  @IsNumber()
  amount: number;

  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @IsString()
  @IsOptional()
  token?: string; // For payment tokens (e.g., Paystack)
}

export class RefundPaymentDto {
  @IsUUID()
  paymentId: string;

  @IsNumber()
  @IsOptional()
  amount?: number; // If not specified, refund full amount

  @IsString()
  @IsOptional()
  reason?: string;
}