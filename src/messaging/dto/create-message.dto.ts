import { IsString, IsUUID, IsOptional, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMessageDto {
  @ApiProperty({
    description: 'Content of the message',
    example: 'Hello, how are you?',
  })
  @IsString()
  content: string;

  @ApiProperty({
    description: 'ID of the receiver user',
    example: 'uuid-string',
  })
  @IsUUID()
  receiverId: string;

  @ApiProperty({
    description: 'ID of the parent message for threading (optional)',
    example: 'uuid-string',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  parentId?: string;

  @ApiProperty({
    description: 'Array of attachment file URLs (optional)',
    example: ['https://example.com/file1.pdf', 'https://example.com/file2.jpg'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  attachments?: string[];

  @ApiProperty({
    description: 'ID of the event related to this message (optional)',
    example: 'uuid-string',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  eventId?: string;
}