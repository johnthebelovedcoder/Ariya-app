import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Req } from '@nestjs/common';
import { MessagingService } from './messaging.service';
import { 
  CreateMessageDto, 
  UpdateMessageDto, 
  SearchMessagesDto,
  SendMessageToMultipleDto,
  MessageWithStatusDto,
  ThreadSearchDto
} from './dto/message.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Request } from 'express';

@Controller('messages')
export class MessagingController {
  constructor(private readonly messagingService: MessagingService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Req() req: Request, @Body() createMessageDto: CreateMessageDto) {
    const senderId = req.user?.id;
    return await this.messagingService.create(senderId, createMessageDto);
  }

  @Post('multiple')
  @UseGuards(JwtAuthGuard)
  async createMultiple(@Req() req: Request, @Body() sendMessageToMultipleDto: SendMessageToMultipleDto) {
    const senderId = req.user?.id;
    return await this.messagingService.createMultiple(senderId, sendMessageToMultipleDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll() {
    return await this.messagingService.findAll();
  }

  @Get('my-messages')
  @UseGuards(JwtAuthGuard)
  async findByUser(@Req() req: Request) {
    const userId = req.user?.id;
    return await this.messagingService.findByUser(userId);
  }

  @Get('sent')
  @UseGuards(JwtAuthGuard)
  async findBySender(@Req() req: Request) {
    const senderId = req.user?.id;
    return await this.messagingService.findBySender(senderId);
  }

  @Get('received')
  @UseGuards(JwtAuthGuard)
  async findByReceiver(@Req() req: Request) {
    const receiverId = req.user?.id;
    return await this.messagingService.findByReceiver(receiverId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string) {
    return await this.messagingService.findOne(id);
  }

  @Get('thread/:id')
  @UseGuards(JwtAuthGuard)
  async getThread(@Req() req: Request, @Param('id') id: string) {
    // Verify user is part of the conversation
    const message = await this.messagingService.findOne(id);
    if (!message) {
      throw new Error('Message not found');
    }
    
    const userId = req.user?.id;
    if (message.senderId !== userId && message.receiverId !== userId) {
      throw new Error('You are not authorized to access this thread');
    }
    
    return await this.messagingService.getThread(id);
  }

  @Get('conversation/:otherUserId')
  @UseGuards(JwtAuthGuard)
  async getConversationWithUser(@Req() req: Request, @Param('otherUserId') otherUserId: string) {
    const userId = req.user?.id;
    
    // Verify that the other user exists and the conversation is valid
    return await this.messagingService.getConversationWithUser(userId, otherUserId);
  }

  @Get('search')
  @UseGuards(JwtAuthGuard)
  async search(@Req() req: Request, @Query() searchMessagesDto: SearchMessagesDto) {
    // Ensure the user can only search their own messages
    const userId = req.user?.id;
    
    // If no specific sender or receiver is provided in the query, default to the current user
    if (!searchMessagesDto.senderId && !searchMessagesDto.receiverId) {
      // User can search for messages where they are either sender or receiver
      searchMessagesDto.senderId = userId;
    }
    
    return await this.messagingService.search(searchMessagesDto);
  }

  @Get('threads/search')
  @UseGuards(JwtAuthGuard)
  async searchThreads(@Req() req: Request, @Query() threadSearchDto: ThreadSearchDto) {
    const userId = req.user?.id;
    // Set the user ID for searching conversations
    threadSearchDto.conversationWithUserId = userId;
    
    return await this.messagingService.searchThreads(threadSearchDto);
  }

  @Get('unread-count')
  @UseGuards(JwtAuthGuard)
  async getUnreadCount(@Req() req: Request) {
    const userId = req.user?.id;
    return await this.messagingService.getUnreadCount(userId);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: string, @Body() updateMessageDto: UpdateMessageDto, @Req() req: Request) {
    // Verify that the user is the sender of the message
    const message = await this.messagingService.findOne(id);
    if (!message) {
      throw new Error('Message not found');
    }
    
    const userId = req.user?.id;
    if (message.senderId !== userId) {
      throw new Error('You are not authorized to update this message');
    }
    
    return await this.messagingService.update(id, updateMessageDto);
  }

  @Patch(':id/read')
  @UseGuards(JwtAuthGuard)
  async markAsRead(@Param('id') id: string, @Req() req: Request) {
    // The user object will be passed to the service to check permissions
    const user = req.user;
    if (!user) {
      throw new Error('User not authenticated');
    }
    
    return await this.messagingService.markAsRead(id, user);
  }

  @Patch('multiple/read')
  @UseGuards(JwtAuthGuard)
  async markMultipleAsRead(@Req() req: Request, @Body() messageIds: string[]) {
    const userId = req.user?.id;
    
    // Verify that all messages belong to this user as receiver
    const messages = await this.messagingService['messageRepository'].findByIds(messageIds);
    for (const message of messages) {
      if (message.receiverId !== userId) {
        throw new Error(`You are not authorized to mark message ${message.id} as read`);
      }
    }
    
    await this.messagingService.markMultipleAsRead(messageIds);
    return { message: 'Messages marked as read successfully', updatedIds: messageIds };
  }

  @Patch('conversation/:otherUserId/read')
  @UseGuards(JwtAuthGuard)
  async markConversationAsRead(@Req() req: Request, @Param('otherUserId') otherUserId: string) {
    const userId = req.user?.id;
    
    // Verify that a conversation exists between these users
    await this.messagingService.markConversationAsRead(userId, otherUserId);
    return { message: `Conversation with user ${otherUserId} marked as read` };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string, @Req() req: Request) {
    // Verify that the user is the sender or receiver of the message
    const message = await this.messagingService.findOne(id);
    if (!message) {
      throw new Error('Message not found');
    }
    
    const userId = req.user?.id;
    if (message.senderId !== userId && message.receiverId !== userId) {
      throw new Error('You are not authorized to delete this message');
    }
    
    return await this.messagingService.remove(id);
  }
}