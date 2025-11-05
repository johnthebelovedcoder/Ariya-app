import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { InquiriesService } from './inquiries.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Inquiries')
@Controller('api/v1/inquiries')
export class InquiriesController {
  constructor(private readonly inquiriesService: InquiriesService) {}

  @Post()
  @ApiOperation({ summary: 'Create inquiry or quote request to vendor' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        vendorId: { type: 'string', description: 'Vendor ID (required)' },
        eventId: { type: 'string', description: 'Event ID (optional)' },
        eventType: { type: 'string', description: 'Event type (required if no eventId)' },
        eventDate: { type: 'string', format: 'date', description: 'Event date (required)' },
        eventLocation: {
          type: 'object',
          properties: {
            city: { type: 'string' },
            state: { type: 'string' }
          }
        },
        guestCount: { type: 'number', description: 'Number of guests (optional)' },
        budget: { type: 'number', description: 'Budget (optional)' },
        message: { type: 'string', description: 'Inquiry message, min 50 chars (required)' },
        preferredContactMethod: { type: 'string', enum: ['email', 'phone', 'message'], description: 'Default: email' },
        requestType: { type: 'string', enum: ['inquiry', 'quote'], description: 'Default: inquiry' }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Inquiry sent successfully',
    schema: {
      example: {
        inquiryId: 'inquiry1',
        vendorId: 'vendor1',
        businessName: 'ABC Vendor',
        eventId: 'event1',
        eventType: 'wedding',
        eventDate: '2024-12-25',
        status: 'pending',
        requestType: 'quote',
        message: 'Hello, I would like a quote for my wedding...',
        sentBy: {
          userId: 'user1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          phone: '+1234567890'
        },
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden (not planner)' })
  @ApiResponse({ status: 404, description: 'Vendor not found' })
  async createInquiry(@Body() body: any) {
    return await this.inquiriesService.createInquiry(body);
  }

  @Get()
  @ApiOperation({ summary: 'List inquiries (sent/received based on user role)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'responded', 'accepted', 'declined', 'expired', 'all'], description: 'Default: all' })
  @ApiQuery({ name: 'eventId', required: false, type: String, description: 'Filter by event ID' })
  @ApiQuery({ name: 'vendorId', required: false, type: String, description: 'Filter by vendor ID' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Default: 1' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Default: 20, Max: 50' })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['date', 'status'], description: 'Default: date' })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'], description: 'Default: desc' })
  @ApiResponse({ 
    status: 200, 
    description: 'Inquiries retrieved successfully',
    schema: {
      example: {
        inquiries: [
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
            createdAt: '2023-01-01T00:00:00.000Z',
            respondedAt: null,
            expiresAt: '2023-02-01T00:00:00.000Z'
          }
        ],
        summary: {
          total: 1,
          pending: 1,
          responded: 0,
          accepted: 0,
          declined: 0
        },
        pagination: {
          page: 1,
          limit: 20,
          total: 1,
          totalPages: 1
        }
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getInquiries(
    @Query('status') status?: string,
    @Query('eventId') eventId?: string,
    @Query('vendorId') vendorId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: string,
  ) {
    const options = {
      status,
      eventId,
      vendorId,
      page: page ? Number(page) : 1,
      limit: limit ? Math.min(Number(limit), 50) : 20,
      sortBy: sortBy || 'date',
      sortOrder: sortOrder || 'desc'
    };
    return await this.inquiriesService.getInquiries(options);
  }

  @Get(':inquiryId')
  @ApiOperation({ summary: 'Get inquiry details' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'inquiryId', description: 'Inquiry ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Inquiry details retrieved successfully',
    schema: {
      example: {
        inquiryId: 'inquiry1',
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
        response: {
          message: 'Thank you for your inquiry, here is our quote...',
          quote: {
            amount: 2500,
            description: 'Full day photography service',
            validUntil: '2023-12-31',
            includes: ['8 hours coverage', '500 edited photos', 'online gallery'],
            terms: 'Deposit required to secure booking'
          },
          respondedAt: '2023-01-02T10:00:00.000Z',
          respondedBy: {
            userId: 'vendor-user1',
            firstName: 'Jane',
            lastName: 'Smith'
          }
        },
        conversation: {
          conversationId: 'conv1',
          unreadCount: 0
        },
        createdAt: '2023-01-01T00:00:00.000Z',
        expiresAt: '2023-02-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Inquiry not found' })
  async getInquiry(@Param('inquiryId') inquiryId: string) {
    return await this.inquiriesService.getInquiry(inquiryId);
  }

  @Put(':inquiryId/respond')
  @ApiOperation({ summary: 'Vendor responds to inquiry with quote/message' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'inquiryId', description: 'Inquiry ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', description: 'Response message, min 50 chars (required)' },
        quote: {
          type: 'object',
          properties: {
            amount: { type: 'number', description: 'Quote amount (required)' },
            description: { type: 'string', description: 'Quote description (optional)' },
            validUntil: { type: 'string', format: 'date', description: 'Quote validity date, default: 30 days' },
            includes: { type: 'array', items: { type: 'string' }, description: 'What\'s included (optional)' },
            terms: { type: 'string', description: 'Terms (optional)' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Inquiry responded successfully',
    schema: {
      example: {
        inquiryId: 'inquiry1',
        status: 'responded',
        response: {
          message: 'Thank you for your inquiry, here is our quote...',
          quote: {
            amount: 2500,
            description: 'Full day photography service',
            validUntil: '2023-12-31',
            includes: ['8 hours coverage', '500 edited photos', 'online gallery'],
            terms: 'Deposit required to secure booking'
          },
          respondedAt: '2023-01-02T10:00:00.000Z'
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden (not your inquiry)' })
  @ApiResponse({ status: 404, description: 'Inquiry not found' })
  @ApiResponse({ status: 409, description: 'Already responded' })
  async respondToInquiry(@Param('inquiryId') inquiryId: string, @Body() body: any) {
    return await this.inquiriesService.respondToInquiry(inquiryId, body);
  }

  @Put(':inquiryId/status')
  @ApiOperation({ summary: 'Update inquiry status (accept/decline)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'inquiryId', description: 'Inquiry ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['accepted', 'declined'], description: 'Required' },
        reason: { type: 'string', description: 'Reason for decline (optional)' },
        proceedToBooking: { type: 'boolean', description: 'Whether to proceed to booking, default: false for accepted' }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Inquiry status updated successfully',
    schema: {
      example: {
        inquiryId: 'inquiry1',
        status: 'accepted',
        updatedAt: '2023-01-02T10:00:00.000Z',
        bookingId: 'booking123' // Only if proceedToBooking was true
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Inquiry not found' })
  async updateInquiryStatus(@Param('inquiryId') inquiryId: string, @Body() body: any) {
    return await this.inquiriesService.updateInquiryStatus(inquiryId, body);
  }
}