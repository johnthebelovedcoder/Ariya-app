import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Bookings')
@Controller('api/v1/bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create booking for vendor' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        vendorId: { type: 'string', description: 'Vendor ID' },
        eventId: { type: 'string', description: 'Event ID' },
        inquiryId: { type: 'string', description: 'Inquiry ID (optional, link to inquiry)' },
        serviceDate: { type: 'string', format: 'date', description: 'Service date' },
        serviceTime: { type: 'string', description: 'Service time (optional, HH:MM)' },
        serviceEndTime: { type: 'string', description: 'Service end time (optional, HH:MM)' },
        contractAmount: { type: 'number', description: 'Contract amount (positive)' },
        depositAmount: { type: 'number', description: 'Deposit amount (optional)' },
        depositDueDate: { type: 'string', format: 'date', description: 'Deposit due date (optional)' },
        notes: { type: 'string', description: 'Notes (optional, max 1000 chars)' },
        packageId: { type: 'string', description: 'Package ID (optional, if booking specific package)' }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Booking created successfully',
    schema: {
      example: {
        bookingId: 'booking1',
        vendorId: 'vendor1',
        businessName: 'ABC Vendor',
        eventId: 'event1',
        eventName: 'John\'s Wedding',
        status: 'pending',
        serviceDate: '2024-12-25',
        serviceTime: '17:00',
        contractAmount: 5000,
        depositAmount: 1000,
        depositPaid: 0,
        balanceDue: 5000,
        depositDueDate: '2024-11-25',
        confirmationCode: 'CONF123456',
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden (event owner only)' })
  @ApiResponse({ status: 404, description: 'Vendor or event not found' })
  @ApiResponse({ status: 409, description: 'Vendor not available' })
  async createBooking(@Body() body: any) {
    return await this.bookingsService.createBooking(body);
  }

  @Get()
  @ApiOperation({ summary: 'List bookings (sent/received based on user role)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'confirmed', 'cancelled', 'completed', 'all'] })
  @ApiQuery({ name: 'eventId', required: false, type: String })
  @ApiQuery({ name: 'vendorId', required: false, type: String })
  @ApiQuery({ name: 'upcoming', required: false, type: Boolean })
  @ApiQuery({ name: 'startDate', required: false, type: String, format: 'date' })
  @ApiQuery({ name: 'endDate', required: false, type: String, format: 'date' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Default: 1' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Default: 20, Max: 50' })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['serviceDate', 'createdAt', 'amount'], description: 'Default: createdAt' })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'], description: 'Default: desc' })
  @ApiResponse({ 
    status: 200, 
    description: 'Bookings retrieved successfully',
    schema: {
      example: {
        bookings: [
          {
            bookingId: 'booking1',
            vendor: {
              vendorId: 'vendor1',
              businessName: 'ABC Vendor',
              category: 'Photography',
              thumbnailImage: 'https://example.com/vendor.jpg',
              contact: {
                email: 'contact@abcvendor.com',
                phone: '+1987654321'
              }
            },
            event: {
              eventId: 'event1',
              name: 'John\'s Wedding',
              date: '2024-12-25'
            },
            status: 'confirmed',
            serviceDate: '2024-12-25',
            serviceTime: '17:00',
            contractAmount: 5000,
            depositPaid: 1000,
            balanceDue: 4000,
            paymentStatus: 'partial',
            confirmationCode: 'CONF123456',
            daysUntilService: 419,
            createdAt: '2023-01-01T00:00:00.000Z'
          }
        ],
        summary: {
          total: 1,
          pending: 0,
          confirmed: 1,
          upcoming: 1,
          totalRevenue: 5000,
          totalPaid: 1000,
          totalOutstanding: 4000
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
  async getBookings(
    @Query('status') status?: string,
    @Query('eventId') eventId?: string,
    @Query('vendorId') vendorId?: string,
    @Query('upcoming') upcoming?: boolean,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: string,
  ) {
    const options = {
      status,
      eventId,
      vendorId,
      upcoming: upcoming === true,
      startDate,
      endDate,
      page: page ? Number(page) : 1,
      limit: limit ? Math.min(Number(limit), 50) : 20,
      sortBy: sortBy || 'createdAt',
      sortOrder: sortOrder || 'desc'
    };
    return await this.bookingsService.getBookings(options);
  }

  @Get(':bookingId')
  @ApiOperation({ summary: 'Get booking details' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'bookingId', description: 'Booking ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Booking details retrieved successfully',
    schema: {
      example: {
        bookingId: 'booking1',
        vendor: {
          vendorId: 'vendor1',
          businessName: 'ABC Vendor',
          category: 'Photography',
          contact: {
            email: 'contact@abcvendor.com',
            phone: '+1987654321'
          },
          rating: 4.5
        },
        event: {
          eventId: 'event1',
          name: 'John\'s Wedding',
          type: 'wedding',
          date: '2024-12-25',
          location: {
            address: '123 Main St',
            city: 'New York',
            state: 'NY'
          }
        },
        bookedBy: {
          userId: 'user1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          phone: '+1234567890'
        },
        status: 'confirmed',
        serviceDate: '2024-12-25',
        serviceTime: '17:00',
        serviceEndTime: '22:00',
        contractAmount: 5000,
        depositAmount: 1000,
        depositPaid: 1000,
        balanceDue: 4000,
        depositDueDate: '2024-11-25',
        paymentHistory: [
          {
            paymentId: 'pay1',
            amount: 1000,
            paymentType: 'deposit',
            paymentDate: '2023-01-15',
            transactionId: 'txn123'
          }
        ],
        notes: 'Special request for extra hours',
        contract: {
          url: 'https://example.com/contract.pdf',
          signedAt: '2023-01-20T10:00:00.000Z',
          signedBy: 'user1'
        },
        confirmationCode: 'CONF123456',
        conversation: {
          conversationId: 'conv1',
          unreadCount: 0
        },
        canReview: false,
        createdAt: '2023-01-01T00:00:00.000Z',
        confirmedAt: '2023-01-10T10:00:00.000Z',
        completedAt: null,
        cancelledAt: null
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  async getBooking(@Param('bookingId') bookingId: string) {
    return await this.bookingsService.getBooking(bookingId);
  }

  @Put(':bookingId')
  @ApiOperation({ summary: 'Update booking details' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'bookingId', description: 'Booking ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        serviceDate: { type: 'string', format: 'date', description: 'New service date (optional)' },
        serviceTime: { type: 'string', description: 'New service time (optional)' },
        serviceEndTime: { type: 'string', description: 'New service end time (optional)' },
        contractAmount: { type: 'number', description: 'New contract amount (optional)' },
        notes: { type: 'string', description: 'New notes (optional)' }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Booking updated successfully',
    schema: {
      example: {
        bookingId: 'booking1',
        status: 'confirmed',
        serviceDate: '2024-12-26',
        serviceTime: '18:00',
        contractAmount: 5500,
        notes: 'Date changed to Sunday',
        updatedAt: '2023-01-05T10:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 409, description: 'Date not available' })
  async updateBooking(@Param('bookingId') bookingId: string, @Body() body: any) {
    return await this.bookingsService.updateBooking(bookingId, body);
  }

  @Put(':bookingId/confirm')
  @ApiOperation({ summary: 'Confirm booking (vendor action)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'bookingId', description: 'Booking ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        confirmationMessage: { type: 'string', description: 'Confirmation message (optional, max 500 chars)' },
        requiresContract: { type: 'boolean', description: 'Whether contract is required (optional, default: false)' },
        contractUrl: { type: 'string', description: 'Contract URL (optional, if requiresContract)' }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Booking confirmed successfully',
    schema: {
      example: {
        bookingId: 'booking1',
        status: 'confirmed',
        confirmationMessage: 'Looking forward to working with you!',
        confirmedAt: '2023-01-10T10:00:00.000Z',
        contract: {
          url: 'https://example.com/contract.pdf',
          requiresSignature: true
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  @ApiResponse({ status: 409, description: 'Already confirmed' })
  async confirmBooking(@Param('bookingId') bookingId: string, @Body() body: any) {
    return await this.bookingsService.confirmBooking(bookingId, body);
  }

  @Put(':bookingId/cancel')
  @ApiOperation({ summary: 'Cancel booking' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'bookingId', description: 'Booking ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        reason: { type: 'string', description: 'Cancellation reason (required, max 500 chars)' },
        refundAmount: { type: 'number', description: 'Amount to refund (optional)' },
        cancelledBy: { type: 'string', enum: ['planner', 'vendor'], description: 'Auto-detected' }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Booking cancelled successfully',
    schema: {
      example: {
        bookingId: 'booking1',
        status: 'cancelled',
        cancelledAt: '2023-01-15T10:00:00.000Z',
        cancelledBy: 'planner',
        reason: 'Event date changed',
        refundAmount: 500,
        cancellationFee: 50
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  async cancelBooking(@Param('bookingId') bookingId: string, @Body() body: any) {
    return await this.bookingsService.cancelBooking(bookingId, body);
  }

  @Get(':bookingId/contract')
  @ApiOperation({ summary: 'Get booking contract document' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'bookingId', description: 'Booking ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Contract document retrieved successfully'
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Booking or contract not found' })
  async getContract(@Param('bookingId') bookingId: string) {
    // This would return the contract file in a real application
    return await this.bookingsService.getContract(bookingId);
  }
}