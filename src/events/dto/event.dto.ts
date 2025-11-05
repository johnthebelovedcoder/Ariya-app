import { IsString, IsEnum, IsDate, IsNumber, IsOptional, IsBoolean, ValidateNested, IsArray } from 'class-validator';
import { EventType } from '../../database/entities/event.entity';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEventDto {
  @ApiProperty({
    description: 'Name of the event',
    example: 'Wedding Ceremony',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Description of the event',
    example: 'Beautiful outdoor wedding ceremony at the beach',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Type of event',
    enum: EventType,
    example: EventType.WEDDING,
  })
  @IsEnum(EventType)
  type: EventType;

  @ApiProperty({
    description: 'Date of the event',
    type: Date,
    example: '2024-12-25T10:00:00.000Z',
  })
  @IsDate()
  @Type(() => Date)
  date: Date;

  @ApiProperty({
    description: 'Location of the event',
    example: 'Beach Resort, Lagos',
  })
  @IsString()
  location: string;

  @ApiProperty({
    description: 'Budget for the event',
    example: 5000000,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  budget?: number;

  @ApiProperty({
    description: 'List of guests for the event',
    required: false,
  })
  @IsOptional()
  guestList?: any;

  @ApiProperty({
    description: 'Tasks related to the event',
    required: false,
  })
  @IsOptional()
  eventTasks?: any;

  @ApiProperty({
    description: 'Whether the event is completed',
    default: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isCompleted?: boolean;
}

export class UpdateEventDto {
  @ApiProperty({
    description: 'Name of the event',
    example: 'Wedding Ceremony',
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: 'Description of the event',
    example: 'Beautiful outdoor wedding ceremony at the beach',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Type of event',
    enum: EventType,
    required: false,
    example: EventType.WEDDING,
  })
  @IsEnum(EventType)
  @IsOptional()
  type?: EventType;

  @ApiProperty({
    description: 'Date of the event',
    type: Date,
    required: false,
    example: '2024-12-25T10:00:00.000Z',
  })
  @IsDate()
  @Type(() => Date)
  @IsOptional()
  date?: Date;

  @ApiProperty({
    description: 'Location of the event',
    required: false,
    example: 'Beach Resort, Lagos',
  })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiProperty({
    description: 'Budget for the event',
    required: false,
    example: 5000000,
  })
  @IsNumber()
  @IsOptional()
  budget?: number;

  @ApiProperty({
    description: 'List of guests for the event',
    required: false,
  })
  @IsOptional()
  guestList?: any;

  @ApiProperty({
    description: 'Tasks related to the event',
    required: false,
  })
  @IsOptional()
  eventTasks?: any;

  @ApiProperty({
    description: 'Whether the event is completed',
    default: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isCompleted?: boolean;
}

export class SearchEventsDto {
  @ApiProperty({
    description: 'Name to search for',
    required: false,
    example: 'Wedding',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'Location to search for',
    required: false,
    example: 'Lagos',
  })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({
    description: 'Event type to search for',
    enum: EventType,
    required: false,
    example: EventType.WEDDING,
  })
  @IsOptional()
  @IsEnum(EventType)
  type?: EventType;

  @ApiProperty({
    description: 'Date to search for',
    type: Date,
    required: false,
    example: '2024-12-25T10:00:00.000Z',
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  date?: Date;
}