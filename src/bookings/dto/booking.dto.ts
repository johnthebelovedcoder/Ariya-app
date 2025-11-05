import { IsString, IsEnum, IsNumber, IsOptional, IsDate, ValidateNested, IsUUID, IsBoolean } from 'class-validator';
import { BookingStatus } from '../../database/entities/booking.entity';
import { Type } from 'class-transformer';

export class CreateBookingDto {
  @IsEnum(BookingStatus)
  @IsOptional()
  status?: BookingStatus;

  @IsNumber()
  amount: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsOptional()
  details?: any;

  @IsDate()
  @Type(() => Date)
  bookingDate: Date;

  @IsUUID()
  eventId: string;

  @IsUUID()
  vendorId: string;
}

export class UpdateBookingDto {
  @IsEnum(BookingStatus)
  @IsOptional()
  status?: BookingStatus;

  @IsNumber()
  @IsOptional()
  amount?: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsOptional()
  details?: any;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  bookingDate?: Date;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  confirmedAt?: Date;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  completedAt?: Date;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  cancelledAt?: Date;
}

export class SearchBookingsDto {
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsUUID()
  eventId?: string;

  @IsOptional()
  @IsUUID()
  vendorId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  fromDate?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  toDate?: Date;
}