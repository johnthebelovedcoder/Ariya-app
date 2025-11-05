import { IsString, IsEnum, IsOptional, IsUUID, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { NotificationType } from '../../database/entities/notification.entity';

export class CreateNotificationDto {
  @ApiProperty({
    description: 'Type of notification',
    enum: NotificationType,
    example: NotificationType.BOOKING_CONFIRMED,
  })
  @IsEnum(NotificationType)
  type: NotificationType;

  @ApiProperty({
    description: 'Title of the notification',
    example: 'Booking Confirmed',
  })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Message content of the notification',
    example: 'Your booking has been confirmed.',
  })
  @IsString()
  message: string;

  @ApiProperty({
    description: 'Additional data related to the notification (optional)',
    example: { bookingId: '123', vendorId: '456' },
    required: false,
  })
  @IsOptional()
  data?: any;

  @ApiProperty({
    description: 'Action URL for the notification (optional)',
    example: '/bookings/123',
    required: false,
  })
  @IsOptional()
  @IsString()
  actionUrl?: string;

  @ApiProperty({
    description: 'ID of the user to notify',
    example: 'uuid-string',
  })
  @IsUUID()
  userId: string;
}