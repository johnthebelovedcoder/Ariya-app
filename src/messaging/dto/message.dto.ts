import { IsString, IsUUID, IsOptional, IsBoolean, IsDate, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateMessageDto {
  @IsString()
  content: string;

  @IsUUID()
  receiverId: string;

  @IsUUID()
  @IsOptional()
  parentId?: string; // For threading

  @IsArray()
  @IsOptional()
  attachments?: any[]; // For file attachments

  @IsUUID()
  @IsOptional()
  eventId?: string; // Optional event association
}

export class UpdateMessageDto {
  @IsString()
  @IsOptional()
  content?: string;

  @IsBoolean()
  @IsOptional()
  isRead?: boolean;

  @IsBoolean()
  @IsOptional()
  isDeleted?: boolean;

  @IsUUID()
  @IsOptional()
  parentId?: string; // For threading
}

export class SearchMessagesDto {
  @IsOptional()
  @IsUUID()
  senderId?: string;

  @IsOptional()
  @IsUUID()
  receiverId?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  fromDate?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  toDate?: Date;

  @IsOptional()
  @IsUUID()
  parentId?: string; // For searching thread messages

  @IsOptional()
  @IsUUID()
  eventId?: string; // For searching event-related messages
}

export class SendMessageToMultipleDto {
  @IsString()
  content: string;

  @IsArray()
  @IsUUID(undefined, { each: true })
  receiverIds: string[]; // For sending to multiple users

  @IsUUID()
  @IsOptional()
  parentId?: string; // For threading

  @IsArray()
  @IsOptional()
  attachments?: any[];
}

export class MessageWithStatusDto {
  @IsUUID()
  messageId: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsBoolean()
  isRead: boolean;
}

export class ThreadSearchDto {
  @IsUUID()
  @IsOptional()
  conversationWithUserId?: string; // Search messages with a specific user

  @IsUUID()
  @IsOptional()
  eventId?: string; // Search messages related to an event

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  since?: Date; // Search messages since a specific date
}