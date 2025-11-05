import { IsString, IsNumber, IsOptional, IsEnum, IsBoolean, Max, Min, IsUUID } from 'class-validator';
import { ReviewCategory } from '../../database/entities/review.entity';

export class CreateReviewDto {
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @IsString()
  @IsOptional()
  comment?: string;

  @IsEnum(ReviewCategory)
  @IsOptional()
  category?: ReviewCategory;

  @IsString()
  @IsOptional()
  response?: string;

  @IsBoolean()
  @IsOptional()
  isHelpful?: boolean;

  @IsUUID()
  vendorId: string;

  @IsUUID()
  @IsOptional()
  bookingId?: string;
}

export class UpdateReviewDto {
  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  rating?: number;

  @IsString()
  @IsOptional()
  comment?: string;

  @IsString()
  @IsOptional()
  response?: string;

  @IsBoolean()
  @IsOptional()
  isHelpful?: boolean;

  @IsEnum(ReviewCategory)
  @IsOptional()
  category?: ReviewCategory;
}

export class ResponseToReviewDto {
  @IsString()
  response: string;
}

export class GetReviewsDto {
  @IsString()
  @IsOptional()
  vendorId?: string;

  @IsString()
  @IsOptional()
  userId?: string;

  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  minRating?: number;

  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  maxRating?: number;

  @IsEnum(ReviewCategory)
  @IsOptional()
  category?: ReviewCategory;
}