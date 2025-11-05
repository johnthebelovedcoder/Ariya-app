import { IsString, IsEmail, IsOptional, IsNumber, IsEnum, MaxLength, IsMobilePhone, ValidateNested, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class LocationDto {
  @ApiProperty({ example: 'New York', description: 'City name' })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiProperty({ example: 'NY', description: 'State/Province' })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiProperty({ example: 'USA', description: 'Country name' })
  @IsString()
  @IsOptional()
  country?: string;
}

export class UpdateUserDto {
  @ApiProperty({ example: 'John', description: 'First name', required: false })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty({ example: 'Doe', description: 'Last name', required: false })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiProperty({ example: '+1234567890', description: 'Phone number', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'Event planner with 5 years of experience', description: 'Bio (max 500 chars)', required: false, maxLength: 500 })
  @IsString()
  @MaxLength(500)
  @IsOptional()
  bio?: string;

  @ApiProperty({ description: 'Location object', required: false })
  @ValidateNested()
  @Type(() => LocationDto)
  @IsOptional()
  location?: LocationDto;
}