import { IsString, IsNumber, IsOptional, IsUUID, Max, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateReviewDto {
  @ApiProperty({
    description: 'Rating for the vendor (1-5)',
    minimum: 1,
    maximum: 5,
    example: 5,
  })
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({
    description: 'Review title',
    example: 'Excellent service!',
  })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Detailed review content',
    example: 'The vendor provided excellent service and was very professional.',
  })
  @IsString()
  content: string;

  @ApiProperty({
    description: 'ID of the vendor being reviewed',
    example: 'uuid-string',
  })
  @IsUUID()
  vendorId: string;

  @ApiProperty({
    description: 'ID of the event related to this review (optional)',
    example: 'uuid-string',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  eventId?: string;

  @ApiProperty({
    description: 'Whether the review is verified (optional)',
    example: true,
    required: false,
  })
  @IsOptional()
  isVerified?: boolean;
}