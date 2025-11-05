import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { Vendor } from '../database/entities/vendor.entity';
import { Event } from '../database/entities/event.entity';

@Injectable()
export class InquiriesService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
  ) {}

  async createInquiry(data: any): Promise<any> {
    // Validate required fields
    if (!data.vendorId) {
      throw new Error('Vendor ID is required');
    }
    if (!data.eventDate) {
      throw new Error('Event date is required');
    }
    if (!data.message || data.message.length < 50) {
      throw new Error('Message must be at least 50 characters');
    }
    
    // Check if vendor exists
    const vendor = await this.vendorRepository.findOne({ where: { id: data.vendorId } });
    if (!vendor) {
      throw new Error('Vendor not found');
    }

    // Check if event exists if provided
    if (data.eventId) {
      const event = await this.eventRepository.findOne({ where: { id: data.eventId } });
      if (!event) {
        throw new Error('Event not found');
      }
    }

    return {
      inquiryId: 'inquiry-' + Date.now(),
      vendorId: data.vendorId,
      businessName: vendor.name,
      eventId: data.eventId,
      eventType: data.eventType || 'custom',
      eventDate: data.eventDate,
      status: 'pending',
      requestType: data.requestType || 'inquiry',
      message: data.message,
      preferredContactMethod: data.preferredContactMethod || 'email',
      sentBy: {
        userId: 'current-user-id', // Would come from JWT
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '+1234567890'
      },
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
    };
  }

  async getInquiries(options: any): Promise<any> {
    const { status, eventId, vendorId, page, limit, sortBy, sortOrder } = options;
    
    // Return placeholder inquiries
    const allInquiries = [
      {
        inquiryId: 'inquiry1',
        vendor: {
          vendorId: 'vendor1',
          businessName: 'ABC Vendor',
          category: 'Photography',
          thumbnailImage: 'https://example.com/vendor.jpg'
        },
        event: {
          eventId: 'event1',
          name: 'John\'s Wedding',
          date: '2024-12-25'
        },
        status: 'pending',
        requestType: 'quote',
        hasQuote: false,
        quoteAmount: null,
        sentBy: {
          userId: 'user1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          phone: '+1234567890'
        },
        createdAt: new Date(Date.now() - 86400000), // 1 day ago
        respondedAt: null,
        expiresAt: new Date(Date.now() + 2592000000) // 30 days from now
      }
    ];

    // Apply filters
    let filteredInquiries = allInquiries;
    if (status && status !== 'all') {
      filteredInquiries = filteredInquiries.filter(inquiry => inquiry.status === status);
    }
    if (eventId) {
      filteredInquiries = filteredInquiries.filter(inquiry => inquiry.event.eventId === eventId);
    }
    if (vendorId) {
      filteredInquiries = filteredInquiries.filter(inquiry => inquiry.vendor.vendorId === vendorId);
    }

    // Apply sorting
    filteredInquiries.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'date':
          comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        default: // 'date'
          comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return sortOrder === 'desc' ? comparison : -comparison;
    });

    // Apply pagination
    const total = filteredInquiries.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedInquiries = filteredInquiries.slice(start, end);

    // Calculate summary
    const summary = {
      total: filteredInquiries.length,
      pending: filteredInquiries.filter(i => i.status === 'pending').length,
      responded: filteredInquiries.filter(i => i.status === 'responded').length,
      accepted: filteredInquiries.filter(i => i.status === 'accepted').length,
      declined: filteredInquiries.filter(i => i.status === 'declined').length
    };

    return {
      inquiries: paginatedInquiries,
      summary,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async getInquiry(inquiryId: string): Promise<any> {
    return {
      inquiryId,
      vendor: {
        vendorId: 'vendor1',
        businessName: 'ABC Vendor',
        category: 'Photography',
        contact: {
          email: 'contact@abcvendor.com',
          phone: '+1987654321'
        }
      },
      event: {
        eventId: 'event1',
        name: 'John\'s Wedding',
        type: 'wedding',
        date: '2024-12-25',
        location: {
          city: 'New York',
          state: 'NY'
        },
        guestCount: 100
      },
      sentBy: {
        userId: 'user1',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '+1234567890'
      },
      status: 'pending',
      requestType: 'quote',
      message: 'Hello, I would like a quote for my wedding...',
      budget: 5000,
      response: null, // No response yet
      conversation: {
        conversationId: 'conv1',
        unreadCount: 0
      },
      createdAt: new Date(Date.now() - 86400000), // 1 day ago
      expiresAt: new Date(Date.now() + 2592000000) // 30 days from now
    };
  }

  async respondToInquiry(inquiryId: string, data: any): Promise<any> {
    // Validate required fields
    if (!data.message || data.message.length < 50) {
      throw new Error('Response message must be at least 50 characters');
    }
    
    // Check if quote amount is provided and valid
    if (data.quote && data.quote.amount && data.quote.amount <= 0) {
      throw new Error('Quote amount must be positive');
    }

    return {
      inquiryId,
      status: 'responded',
      response: {
        message: data.message,
        quote: data.quote || null,
        respondedAt: new Date()
      }
    };
  }

  async updateInquiryStatus(inquiryId: string, data: any): Promise<any> {
    // Validate status
    if (!['accepted', 'declined'].includes(data.status)) {
      throw new Error('Status must be either "accepted" or "declined"');
    }

    const response: any = {
      inquiryId,
      status: data.status,
      updatedAt: new Date()
    };

    // If accepted and proceed to booking, include booking ID
    if (data.status === 'accepted' && data.proceedToBooking) {
      response.bookingId = 'booking-' + Date.now();
    }

    return response;
  }
}