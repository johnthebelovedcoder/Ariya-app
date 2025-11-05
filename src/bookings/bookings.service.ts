import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { Vendor } from '../database/entities/vendor.entity';
import { Event } from '../database/entities/event.entity';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
  ) {}

  async createBooking(data: any): Promise<any> {
    // In a real application, this would create a booking
    // For now, return a placeholder response
    
    // Validate required fields
    if (!data.vendorId) {
      throw new Error('Vendor ID is required');
    }
    if (!data.eventId) {
      throw new Error('Event ID is required');
    }
    if (!data.serviceDate) {
      throw new Error('Service date is required');
    }
    if (!data.contractAmount || data.contractAmount <= 0) {
      throw new Error('Contract amount must be positive');
    }
    
    // Check if vendor exists
    const vendor = await this.vendorRepository.findOne({ where: { id: data.vendorId } });
    if (!vendor) {
      throw new Error('Vendor not found');
    }
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: data.eventId } });
    if (!event) {
      throw new Error('Event not found');
    }

    // Check if deposit amount is valid
    if (data.depositAmount && data.depositAmount > data.contractAmount) {
      throw new Error('Deposit amount cannot exceed contract amount');
    }

    // Generate confirmation code
    const confirmationCode = 'CONF' + Math.random().toString(36).substr(2, 6).toUpperCase();

    return {
      bookingId: 'booking-' + Date.now(),
      vendorId: data.vendorId,
      businessName: vendor.name,
      eventId: data.eventId,
      eventName: event.name,
      status: 'pending',
      serviceDate: data.serviceDate,
      serviceTime: data.serviceTime || null,
      contractAmount: data.contractAmount,
      depositAmount: data.depositAmount || Math.min(data.contractAmount * 0.2, 1000), // 20% or $1000, whichever is less
      depositPaid: 0,
      balanceDue: data.contractAmount - (data.depositAmount || 0),
      depositDueDate: data.depositDueDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      confirmationCode,
      createdAt: new Date()
    };
  }

  async getBookings(options: any): Promise<any> {
    // In a real application, this would query the Booking entity
    // For now, return a placeholder response
    
    const { status, eventId, vendorId, upcoming, startDate, endDate, page, limit, sortBy, sortOrder } = options;
    
    // Return placeholder bookings
    const allBookings = [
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
        createdAt: new Date(Date.now() - 86400000) // 1 day ago
      }
    ];

    // Apply filters
    let filteredBookings = allBookings;
    if (status && status !== 'all') {
      filteredBookings = filteredBookings.filter(booking => booking.status === status);
    }
    if (eventId) {
      filteredBookings = filteredBookings.filter(booking => booking.event.eventId === eventId);
    }
    if (vendorId) {
      filteredBookings = filteredBookings.filter(booking => booking.vendor.vendorId === vendorId);
    }
    if (upcoming) {
      filteredBookings = filteredBookings.filter(booking => new Date(booking.serviceDate) > new Date());
    }
    if (startDate) {
      filteredBookings = filteredBookings.filter(booking => new Date(booking.serviceDate) >= new Date(startDate));
    }
    if (endDate) {
      filteredBookings = filteredBookings.filter(booking => new Date(booking.serviceDate) <= new Date(endDate));
    }

    // Apply sorting
    filteredBookings.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'serviceDate') {
        comparison = new Date(a.serviceDate).getTime() - new Date(b.serviceDate).getTime();
      } else if (sortBy === 'createdAt') {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (sortBy === 'amount') {
        comparison = a.contractAmount - b.contractAmount;
      }
      return sortOrder === 'desc' ? -comparison : comparison;
    });

    // Apply pagination
    const total = filteredBookings.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedBookings = filteredBookings.slice(start, end);

    // Calculate summary
    const summary = {
      total: filteredBookings.length,
      pending: filteredBookings.filter(b => b.status === 'pending').length,
      confirmed: filteredBookings.filter(b => b.status === 'confirmed').length,
      upcoming: filteredBookings.filter(b => new Date(b.serviceDate) > new Date()).length,
      totalRevenue: filteredBookings.reduce((sum, b) => sum + b.contractAmount, 0),
      totalPaid: filteredBookings.reduce((sum, b) => sum + (b.depositPaid || 0), 0),
      totalOutstanding: filteredBookings.reduce((sum, b) => sum + (b.balanceDue || 0), 0)
    };

    return {
      bookings: paginatedBookings,
      summary,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async getBooking(bookingId: string): Promise<any> {
    // In a real application, this would fetch the specific booking
    // For now, return a placeholder response
    
    return {
      bookingId,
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
      createdAt: new Date(Date.now() - 86400000), // 1 day ago
      confirmedAt: new Date(Date.now() - 43200000), // 12 hours ago
      completedAt: null,
      cancelledAt: null
    };
  }

  async updateBooking(bookingId: string, data: any): Promise<any> {
    // In a real application, this would update the booking
    // For now, return a placeholder response
    
    // Validate data
    if (data.contractAmount && data.contractAmount <= 0) {
      throw new Error('Contract amount must be positive');
    }
    if (data.notes && data.notes.length > 1000) {
      throw new Error('Notes must be less than 1000 characters');
    }

    return {
      bookingId,
      status: 'confirmed', // Status remains unchanged
      serviceDate: data.serviceDate || '2024-12-25',
      serviceTime: data.serviceTime || '18:00',
      contractAmount: data.contractAmount || 5000,
      notes: data.notes || 'Special request for extra hours',
      updatedAt: new Date()
    };
  }

  async confirmBooking(bookingId: string, data: any): Promise<any> {
    // In a real application, this would confirm the booking
    // For now, return a placeholder response
    
    // Validate data
    if (data.confirmationMessage && data.confirmationMessage.length > 500) {
      throw new Error('Confirmation message must be less than 500 characters');
    }

    return {
      bookingId,
      status: 'confirmed',
      confirmationMessage: data.confirmationMessage || 'Looking forward to working with you!',
      confirmedAt: new Date(),
      contract: data.requiresContract ? {
        url: data.contractUrl || 'https://example.com/contract.pdf',
        requiresSignature: true
      } : null
    };
  }

  async cancelBooking(bookingId: string, data: any): Promise<any> {
    // In a real application, this would cancel the booking
    // For now, return a placeholder response
    
    if (!data.reason || data.reason.length > 500) {
      throw new Error('Reason is required and must be less than 500 characters');
    }

    return {
      bookingId,
      status: 'cancelled',
      cancelledAt: new Date(),
      cancelledBy: data.cancelledBy || 'planner',
      reason: data.reason,
      refundAmount: data.refundAmount || 500,
      cancellationFee: 50
    };
  }

  async getContract(bookingId: string): Promise<any> {
    // In a real application, this would return the contract document
    // For now, return a placeholder response
    
    return {
      contractUrl: 'https://example.com/contract-' + bookingId + '.pdf',
      fileName: `contract-${bookingId}.pdf`,
      contentType: 'application/pdf'
    };
  }
}