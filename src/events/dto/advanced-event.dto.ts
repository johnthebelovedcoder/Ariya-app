import { 
  IsString, IsEnum, IsDate, IsNumber, IsOptional, IsBoolean, 
  ValidateNested, IsArray, IsUUID, IsDecimal 
} from 'class-validator';
import { Type } from 'class-transformer';
import { SeatingStatus } from '../../database/entities/seating-arrangement.entity';
import { BudgetItemType, BudgetItemStatus } from '../../database/entities/budget-item.entity';
import { ChecklistItemStatus } from '../../database/entities/event-checklist-item.entity';

// Position DTOs
export class PositionDto {
  @IsNumber()
  x: number;

  @IsNumber()
  y: number;

  @IsNumber()
  @IsOptional()
  rotation?: number;
}

export class TablePositionDto {
  @IsNumber()
  x: number;

  @IsNumber()
  y: number;

  @IsNumber()
  @IsOptional()
  rotation?: number;
}

// Seating DTOs
export class SeatDto {
  @IsString()
  id: string;

  @ValidateNested()
  @Type(() => PositionDto)
  position: PositionDto;

  @IsEnum(SeatingStatus)
  status: SeatingStatus;

  @IsString()
  @IsOptional()
  guestId?: string;

  @IsString()
  @IsOptional()
  guestName?: string;

  @IsString()
  @IsOptional()
  specialRequirements?: string;
}

export class SeatingLayoutDto {
  @ValidateNested({ each: true })
  @Type(() => SeatDto)
  seats: SeatDto[];
}

// Seating arrangement DTOs
export class CreateSeatingArrangementDto {
  @IsString()
  tableName: string;

  @IsNumber()
  capacity: number;

  @IsString()
  @IsOptional()
  shape?: string;

  @ValidateNested()
  @Type(() => SeatingLayoutDto)
  layout: SeatingLayoutDto;

  @IsEnum(SeatingStatus)
  @IsOptional()
  status?: SeatingStatus;

  @IsString()
  @IsOptional()
  notes?: string;

  @ValidateNested()
  @Type(() => TablePositionDto)
  @IsOptional()
  position?: TablePositionDto;
}

export class UpdateSeatingArrangementDto {
  @IsString()
  @IsOptional()
  tableName?: string;

  @IsNumber()
  @IsOptional()
  capacity?: number;

  @ValidateNested()
  @Type(() => SeatingLayoutDto)
  @IsOptional()
  layout?: SeatingLayoutDto;

  @IsEnum(SeatingStatus)
  @IsOptional()
  status?: SeatingStatus;

  @IsString()
  @IsOptional()
  notes?: string;

  @ValidateNested()
  @Type(() => TablePositionDto)
  @IsOptional()
  position?: TablePositionDto;
}

// Budget item DTOs
export class CreateBudgetItemDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(BudgetItemType)
  type: BudgetItemType;

  @IsNumber()
  amount: number;

  @IsString()
  @IsOptional()
  vendorId?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  dueDate?: Date;

  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateBudgetItemDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(BudgetItemType)
  @IsOptional()
  type?: BudgetItemType;

  @IsNumber()
  @IsOptional()
  amount?: number;

  @IsEnum(BudgetItemStatus)
  @IsOptional()
  status?: BudgetItemStatus;

  @IsString()
  @IsOptional()
  vendorId?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  dueDate?: Date;

  @IsBoolean()
  @IsOptional()
  isPaid?: boolean;

  @IsString()
  @IsOptional()
  notes?: string;
}

export class AssignGuestToSeatDto {
  @IsString()
  guestId: string;

  @IsString()
  seatingId: string;

  @IsString()
  seatId: string;
}

// Event checklist DTOs
export class CreateEventChecklistItemDto {
  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(ChecklistItemStatus)
  @IsOptional()
  status?: ChecklistItemStatus;

  @IsString()
  @IsOptional()
  assignedTo?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  dueDate?: Date;

  @IsBoolean()
  @IsOptional()
  isUrgent?: boolean;

  @IsNumber()
  @IsOptional()
  priority?: number;
}

export class UpdateEventChecklistItemDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(ChecklistItemStatus)
  @IsOptional()
  status?: ChecklistItemStatus;

  @IsString()
  @IsOptional()
  assignedTo?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  dueDate?: Date;

  @IsBoolean()
  @IsOptional()
  isUrgent?: boolean;

  @IsNumber()
  @IsOptional()
  priority?: number;
}

export class BulkUpdateChecklistItemsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateEventChecklistItemDtoWithId)
  items: UpdateEventChecklistItemDtoWithId[];
}

export class UpdateEventChecklistItemDtoWithId extends UpdateEventChecklistItemDto {
  @IsUUID()
  id: string;
}