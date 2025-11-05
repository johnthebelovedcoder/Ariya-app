import { IsString, IsDate, IsEnum, IsArray, ValidateNested, IsBoolean, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { AvailabilityStatus } from '../../database/entities/vendor-availability.entity';

export class TimeSlotDto {
  @IsString()
  startTime: string; // e.g. "09:00"

  @IsString()
  endTime: string; // e.g. "10:00"

  @IsEnum(AvailabilityStatus)
  status: AvailabilityStatus;
}

export class CreateVendorAvailabilityDto {
  @IsDate()
  @Type(() => Date)
  date: Date;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TimeSlotDto)
  timeSlots: TimeSlotDto[];

  @IsEnum(AvailabilityStatus)
  overallStatus: AvailabilityStatus;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsBoolean()
  isRecurring: boolean;
}

export class UpdateVendorAvailabilityDto {
  @IsDate()
  @Type(() => Date)
  @IsOptional()
  date?: Date;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TimeSlotDto)
  @IsOptional()
  timeSlots?: TimeSlotDto[];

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

export class CheckAvailabilityDto {
  @IsDate()
  @Type(() => Date)
  date: Date;

  @IsString()
  startTime: string;

  @IsString()
  endTime: string;
}

export class BulkUpdateAvailabilityDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateVendorAvailabilityDto)
  availabilities: UpdateVendorAvailabilityDto[];
}

export class GetAvailabilityDto {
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
  vendorId?: string;
}