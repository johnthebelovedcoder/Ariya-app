import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { Event } from '../database/entities/event.entity';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
  ) {}

  async getConversations(options: any): Promise<any> {
    const { unreadOnly, page, limit, search } = options;
    
    // Check if user exists
    // In a real app, we'd get the user from JWT
    
    // Return placeholder conversations
    const allConversations = [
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
          sentAt: new Date(Date.now() - 3600000), // 1 hour ago
          isRead: false
        },
        unreadCount: 3,
        updatedAt: new Date(Date.now() - 3600000) // 1 hour ago
      }
    ];

    // Apply filters
    let filteredConversations = allConversations;
    if (unreadOnly) {
      filteredConversations = filteredConversations.filter(conv => conv.unreadCount > 0);
    }
    if (search) {
      filteredConversations = filteredConversations.filter(conv => 
        conv.participants.some(p => 
          p.firstName.toLowerCase().includes(search.toLowerCase()) ||
          p.lastName.toLowerCase().includes(search.toLowerCase())
        )
      );
    }

    // Apply pagination
    const total = filteredConversations.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedConversations = filteredConversations.slice(start, end);

    // Calculate total unread messages
    const unreadTotal = filteredConversations.reduce((sum, conv) => sum + conv.unreadCount, 0);

    return {
      conversations: paginatedConversations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      unreadTotal
    };
  }

  async getConversation(conversationId: string, options: any): Promise<any> {
    // Check if user has access to this conversation
    // In a real app, we'd verify the user is part of the conversation
    
    return {
      conversationId,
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
          sentAt: new Date(Date.now() - 7200000), // 2 hours ago
          isRead: true,
          readAt: new Date(Date.now() - 7000000), // ~2 hours ago
          attachments: []
        },
        {
          messageId: 'msg2',
          content: 'Sure, happy to help! What would you like to know?',
          sentBy: {
            userId: 'user2',
            firstName: 'Jane',
            lastName: 'Smith'
          },
          sentAt: new Date(Date.now() - 3600000), // 1 hour ago
          isRead: false,
          attachments: []
        }
      ],
      pagination: {
        page: options.page,
        limit: options.limit,
        total: 2,
        hasMore: false
      },
      createdAt: new Date(Date.now() - 86400000) // 1 day ago
    };
  }

  async startConversation(data: any): Promise<any> {
    // Validate required fields
    if (!data.participantId) {
      throw new Error('Participant ID is required');
    }
    if (data.initialMessage && data.initialMessage.length > 2000) {
      throw new Error('Initial message must be less than 2000 characters');
    }
    
    // Check if participants exist
    const participant = await this.userRepository.findOne({ where: { id: data.participantId } });
    if (!participant) {
      throw new Error('Participant not found');
    }

    // Check if conversation already exists between these users
    // In a real app, we'd query the database

    return {
      conversationId: 'conv' + Date.now(),
      participants: [
        {
          userId: 'current-user-id', // Would come from JWT
          firstName: 'Current',
          lastName: 'User',
          profilePicture: 'https://example.com/current-profile.jpg',
          userType: 'planner'
        },
        {
          userId: data.participantId,
          firstName: 'Other',
          lastName: 'User',
          profilePicture: 'https://example.com/other-profile.jpg',
          userType: 'vendor'
        }
      ],
      relatedTo: {
        type: data.relatedType || 'general',
        id: data.relatedId || null,
        eventName: null,
        vendorName: null
      },
      createdAt: new Date()
    };
  }

  async sendMessage(conversationId: string, data: any): Promise<any> {
    // Validate required fields
    if (!data.content) {
      throw new Error('Message content is required');
    }
    if (data.content.length > 2000) {
      throw new Error('Message content must be less than 2000 characters');
    }
    
    // Validate attachments if provided
    if (data.attachments && data.attachments.length > 5) {
      throw new Error('Maximum 5 attachments allowed per message');
    }

    return {
      messageId: 'msg' + Date.now(),
      conversationId,
      content: data.content,
      sentBy: {
        userId: 'current-user-id', // Would come from JWT
        firstName: 'Current',
        lastName: 'User'
      },
      sentAt: new Date(),
      isRead: false,
      attachments: data.attachments || []
    };
  }

  async markMessageAsRead(messageId: string): Promise<any> {
    return {
      messageId,
      isRead: true,
      readAt: new Date()
    };
  }
}