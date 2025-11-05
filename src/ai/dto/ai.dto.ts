import { IsString, IsNumber, IsOptional, IsArray, IsEnum, IsBoolean, IsDateString } from 'class-validator';

export enum EventType {
  WEDDING = 'WEDDING',
  BIRTHDAY = 'BIRTHDAY',
  CORPORATE = 'CORPORATE',
  CONCERT = 'CONCERT',
  CONFERENCE = 'CONFERENCE',
  FESTIVAL = 'FESTIVAL',
  OTHER = 'OTHER',
}

export class BudgetEstimationDto {
  @IsEnum(EventType)
  eventType: EventType;

  @IsNumber()
  guestCount: number;

  @IsString()
  location: string;

  @IsNumber()
  @IsOptional()
  budget?: number;
}

export class EventIdeaDto {
  @IsString()
  occasion: string;

  @IsNumber()
  guestCount: number;

  @IsString()
  atmosphere: string;

  @IsString()
  @IsOptional()
  location?: string;
}

export class VendorRecommendationDto {
  @IsString()
  eventType: string;

  @IsNumber()
  @IsOptional()
  maxBudget?: number;

  @IsString()
  @IsOptional()
  location?: string;

  @IsArray()
  @IsOptional()
  preferredCategories?: string[];
}

export class BudgetBreakdownDto {
  @IsNumber()
  totalBudget: number;

  @IsString()
  eventType: string;

  @IsNumber()
  guestCount: number;
}

// New DTOs for additional AI services
export class CostOptimizationDto {
  @IsNumber()
  currentBudget: number;

  @IsString()
  eventType: string;

  @IsNumber()
  guestCount: number;

  @IsString()
  @IsOptional()
  location?: string;

  @IsArray()
  @IsOptional()
  expenseCategories?: { name: string; amount: number; percentage: number }[];
}

export class TimelineGeneratorDto {
  @IsString()
  eventType: string;

  @IsDateString()
  eventDate: string;

  @IsNumber()
  @IsOptional()
  durationDays?: number;

  @IsString()
  @IsOptional()
  location?: string;

  @IsArray()
  @IsOptional()
  keyMilestones?: string[];
}

export class ThemeSuggestionDto {
  @IsString()
  eventType: string;

  @IsString()
  @IsOptional()
  colorPalette?: string;

  @IsString()
  @IsOptional()
  style?: string; // e.g., 'modern', 'vintage', 'rustic', etc.

  @IsString()
  @IsOptional()
  location?: string;

  @IsNumber()
  @IsOptional()
  guestCount?: number;

  @IsString()
  @IsOptional()
  atmosphere?: string;
}

export class AIFeedbackDto {
  @IsString()
  endpoint: string; // The AI endpoint the feedback is for

  @IsString()
  responseId: string; // The ID of the response being rated

  @IsNumber()
  rating: number; // 1-5 rating

  @IsString()
  @IsOptional()
  feedback?: string; // Optional detailed feedback

  @IsBoolean()
  @IsOptional()
  helpful?: boolean; // Whether the response was helpful
}