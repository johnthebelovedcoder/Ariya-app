import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Messages')
@Controller('api/v1/messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get('conversations')
  @ApiOperation({ summary: 'List all conversations' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiQuery({ name: 'unreadOnly', required: false, type: Boolean, description: 'Default: false' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Default: 1' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Default: 20, Max: 50' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search by participant name' })
  @ApiResponse({ 
    status: 200, 
    description: 'Conversations retrieved successfully',
    schema: {
      example: {
        conversations: [
          {
            conversationId: 'conv1',
            participants: [
              {
                userId: 'user1',
                firstName: 'John',
                lastName: 'Doe',
                profilePicture: 'https://example.com/profile1.jpg',
                userType: 'planner'
              },
              {
                userId: 'user2',
                firstName: 'Jane',
                lastName: 'Smith',
                profilePicture: 'https://example.com/profile2.jpg',
                userType: 'vendor'
              }
            ],
            relatedTo: {
              type: 'booking',
              id: 'booking1',
              eventName: 'John\'s Wedding',
              vendorName: 'ABC Photography'
            },
            lastMessage: {
              messageId: 'msg1',
              content: 'Hi, I have a few questions about the package...',
              sentBy: 'user1',
              sentAt: '2023-01-01T10:00:00.000Z',
              isRead: false
            },
            unreadCount: 3,
            updatedAt: '2023-01-01T10:00:00.000Z'
          }
        ],
        pagination: {
          page: 1,
          limit: 20,
          total: 1,
          totalPages: 1
        },
        unreadTotal: 3
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getConversations(
    @Query('unreadOnly') unreadOnly?: boolean,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
  ) {
    const options = {
      unreadOnly: unreadOnly === true,
      page: page ? Number(page) : 1,
      limit: limit ? Math.min(Number(limit), 50) : 20,
      search: search || ''
    };
    return await this.messagesService.getConversations(options);
  }

  @Get('conversations/:conversationId')
  @ApiOperation({ summary: 'Get conversation thread with messages' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'conversationId', description: 'Conversation ID' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Default: 1' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Default: 50, Max: 100' })
  @ApiQuery({ name: 'before', required: false, type: String, format: 'date-time', description: 'Load messages before timestamp' })
  @ApiResponse({ 
    status: 200, 
    description: 'Conversation retrieved successfully',
    schema: {
      example: {
        conversationId: 'conv1',
        participants: [
          {
            userId: 'user1',
            firstName: 'John',
            lastName: 'Doe',
            profilePicture: 'https://example.com/profile1.jpg',
            userType: 'planner',
            isOnline: true
          },
          {
            userId: 'user2',
            firstName: 'Jane',
            lastName: 'Smith',
            profilePicture: 'https://example.com/profile2.jpg',
            userType: 'vendor',
            isOnline: false
          }
        ],
        relatedTo: {
          type: 'booking',
          id: 'booking1',
          details: {
            eventId: 'event1',
            eventName: 'John\'s Wedding',
            serviceDate: '2024-12-25',
            status: 'confirmed'
          }
        },
        messages: [
          {
            messageId: 'msg1',
            content: 'Hi, I have a few questions about the package...',
            sentBy: {
              userId: 'user1',
              firstName: 'John',
              lastName: 'Doe'
            },
            sentAt: '2023-01-01T10:00:00.000Z',
            isRead: true,
            readAt: '2023-01-01T10:05:00.000Z',
            attachments: []
          }
        ],
        pagination: {
          page: 1,
          limit: 50,
          total: 1,
          hasMore: false
        },
        createdAt: '2023-01-01T09:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  async getConversation(
    @Param('conversationId') conversationId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('before') before?: string,
  ) {
    const options = {
      page: page ? Number(page) : 1,
      limit: limit ? Math.min(Number(limit), 100) : 50,
      before: before ? new Date(before) : null
    };
    return await this.messagesService.getConversation(conversationId, options);
  }

  @Post('conversations')
  @ApiOperation({ summary: 'Start new conversation' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        participantId: { type: 'string', description: 'User ID of other party (required)' },
        relatedType: { type: 'string', enum: ['inquiry', 'booking', 'general'], description: 'Related entity type (optional)' },
        relatedId: { type: 'string', description: 'Related entity ID (optional)' },
        initialMessage: { type: 'string', description: 'Initial message (optional, max 2000 chars)' }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Conversation started successfully',
    schema: {
      example: {
        conversationId: 'conv2',
        participants: [
          {
            userId: 'user1',
            firstName: 'John',
            lastName: 'Doe',
            profilePicture: 'https://example.com/profile1.jpg',
            userType: 'planner'
          },
          {
            userId: 'user3',
            firstName: 'Bob',
            lastName: 'Johnson',
            profilePicture: 'https://example.com/profile3.jpg',
            userType: 'vendor'
          }
        ],
        relatedTo: {
          type: 'general',
          id: null,
          eventName: null,
          vendorName: null
        },
        createdAt: '2023-01-02T10:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Participant not found' })
  @ApiResponse({ status: 409, description: 'Conversation exists' })
  async startConversation(@Body() body: any) {
    return await this.messagesService.startConversation(body);
  }

  @Post('conversations/:conversationId/messages')
  @ApiOperation({ summary: 'Send message in conversation' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'conversationId', description: 'Conversation ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        content: { type: 'string', description: 'Message content (required, max 2000 chars)' },
        attachments: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              type: { type: 'string', enum: ['image', 'document', 'pdf'] },
              url: { type: 'string' },
              filename: { type: 'string' },
              size: { type: 'number' }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Message sent successfully',
    schema: {
      example: {
        messageId: 'msg2',
        conversationId: 'conv1',
        content: 'Thanks for the information!',
        sentBy: {
          userId: 'user2',
          firstName: 'Jane',
          lastName: 'Smith'
        },
        sentAt: '2023-01-01T11:00:00.000Z',
        isRead: false,
        attachments: []
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  async sendMessage(
    @Param('conversationId') conversationId: string,
    @Body() body: any
  ) {
    return await this.messagesService.sendMessage(conversationId, body);
  }

  @Put('messages/:messageId/read')
  @ApiOperation({ summary: 'Mark message as read' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'messageId', description: 'Message ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Message marked as read',
    schema: {
      example: {
        messageId: 'msg1',
        isRead: true,
        readAt: '2023-01-01T10:05:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  async markMessageAsRead(@Param('messageId') messageId: string) {
    return await this.messagesService.markMessageAsRead(messageId);
  }
}