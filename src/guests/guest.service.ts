import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { Event } from '../database/entities/event.entity';
import { Guest } from '../database/entities/guest.entity';

@Injectable()
export class GuestService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
    @InjectRepository(Guest)
    private guestRepository: Repository<Guest>,
  ) {}

  async getGuests(eventId: string, options: any): Promise<any> {
    // In a real application, this would fetch guests for the event
    // For now, return a placeholder response
    
    const { page, limit, rsvpStatus, segment, search, sortBy } = options;
    
    // Return placeholder guests
    const allGuests = [
      {
        guestId: 'guest1',
        firstName: 'Alice',
        lastName: 'Johnson',
        email: 'alice@example.com',
        phone: '+1234567890',
        rsvpStatus: 'yes',
        plusOnes: 1,
        segment: 'friends',
        dietaryRestrictions: 'vegetarian',
        notes: 'Bringing plus one',
        table: 'Table 1',
        invitationSent: true,
        invitationSentAt: new Date(Date.now() - 86400000), // 1 day ago
        rsvpAt: new Date(Date.now() - 43200000), // 12 hours ago
        createdAt: new Date(Date.now() - 86400000) // 1 day ago
      },
      {
        guestId: 'guest2',
        firstName: 'Bob',
        lastName: 'Smith',
        email: 'bob@example.com',
        phone: '+0987654321',
        rsvpStatus: 'pending',
        plusOnes: 0,
        segment: 'family',
        dietaryRestrictions: null,
        notes: null,
        table: null,
        invitationSent: true,
        invitationSentAt: new Date(Date.now() - 172800000), // 2 days ago
        rsvpAt: null,
        createdAt: new Date(Date.now() - 172800000) // 2 days ago
      }
    ];

    // Apply filters
    let filteredGuests = allGuests;
    if (rsvpStatus && rsvpStatus !== 'all') {
      filteredGuests = filteredGuests.filter(guest => guest.rsvpStatus === rsvpStatus);
    }
    if (segment) {
      filteredGuests = filteredGuests.filter(guest => guest.segment === segment);
    }
    if (search) {
      filteredGuests = filteredGuests.filter(guest => 
        guest.firstName.toLowerCase().includes(search.toLowerCase()) ||
        guest.lastName.toLowerCase().includes(search.toLowerCase()) ||
        guest.email.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Apply sorting
    filteredGuests.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'name':
          comparison = (a.firstName + a.lastName).localeCompare(b.firstName + b.lastName);
          break;
        case 'rsvpStatus':
          comparison = a.rsvpStatus.localeCompare(b.rsvpStatus);
          break;
        case 'createdAt':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        default: // default to name
          comparison = (a.firstName + a.lastName).localeCompare(b.firstName + b.lastName);
      }
      return comparison;
    });

    // Apply pagination
    const total = filteredGuests.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedGuests = filteredGuests.slice(start, end);

    // Calculate summary
    const summary = {
      totalGuests: allGuests.length,
      rsvpYes: allGuests.filter(g => g.rsvpStatus === 'yes').length,
      rsvpNo: allGuests.filter(g => g.rsvpStatus === 'no').length,
      rsvpPending: allGuests.filter(g => g.rsvpStatus === 'pending').length,
      totalAttending: allGuests
        .filter(g => g.rsvpStatus === 'yes')
        .reduce((sum, g) => sum + 1 + (g.plusOnes || 0), 0)
    };

    return {
      guests: paginatedGuests,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      summary
    };
  }

  async addGuest(eventId: string, data: any): Promise<any> {
    // In a real application, this would add a guest to the event
    // For now, return a placeholder response
    
    // Validate required fields
    if (!data.firstName) {
      throw new Error('First name is required');
    }
    if (!data.lastName) {
      throw new Error('Last name is required');
    }
    
    // Validate email if provided
    if (data.email && !data.email.includes('@')) {
      throw new Error('Invalid email format');
    }
    
    // Validate plus ones if provided
    if (data.plusOnes && data.plusOnes < 0) {
      throw new Error('Plus ones cannot be negative');
    }
    
    // Validate dietary restrictions length if provided
    if (data.dietaryRestrictions && data.dietaryRestrictions.length > 500) {
      throw new Error('Dietary restrictions must be less than 500 characters');
    }
    
    // Validate notes length if provided
    if (data.notes && data.notes.length > 1000) {
      throw new Error('Notes must be less than 1000 characters');
    }

    return {
      guestId: 'guest-' + Date.now(),
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email || null,
      phone: data.phone || null,
      rsvpStatus: 'pending',
      plusOnes: data.plusOnes || 0,
      segment: data.segment || 'guest',
      dietaryRestrictions: data.dietaryRestrictions || null,
      notes: data.notes || null,
      table: data.table || null,
      invitationSent: data.sendInvitation || false,
      createdAt: new Date()
    };
  }

  async updateGuest(guestId: string, data: any): Promise<any> {
    // In a real application, this would update a guest
    // For now, return a placeholder response
    
    return {
      guestId,
      firstName: data.firstName || 'Alice',
      lastName: data.lastName || 'Johnson',
      email: data.email || 'alice@example.com',
      phone: data.phone || '+1234567890',
      rsvpStatus: data.rsvpStatus || 'pending',
      plusOnes: data.plusOnes || 0,
      segment: data.segment || 'friend',
      dietaryRestrictions: data.dietaryRestrictions || null,
      notes: data.notes || null,
      table: data.table || null,
      updatedAt: new Date()
    };
  }

  async deleteGuest(guestId: string): Promise<any> {
    // In a real application, this would delete a guest
    // For now, return a placeholder response
    
    return {
      message: 'Guest removed from event',
      guestId
    };
  }

  async bulkImportGuests(eventId: string, data: any[]): Promise<any> {
    // In a real application, this would import multiple guests from a CSV
    // For now, return a placeholder response
    
    // Validate input data
    if (!Array.isArray(data)) {
      throw new Error('Input must be an array of guest objects');
    }
    
    if (data.length > 1000) { // Example limit
      throw new Error('Cannot import more than 1000 guests at a time');
    }
    
    for (const guest of data) {
      if (!guest.firstName || !guest.lastName) {
        throw new Error('Each guest must have at least a first and last name');
      }
    }

    // Process the import (in a real app, this would loop through data array)
    const results = {
      imported: 0,
      failed: 0,
      total: data.length,
      errors: [],
      guests: []
    };

    for (let i = 0; i < Math.min(data.length, 10); i++) { // Limit to 10 for demo
      const guest = data[i];
      results.guests.push({
        guestId: 'guest-' + (Date.now() + i),
        firstName: guest.firstName,
        lastName: guest.lastName,
        email: guest.email || null,
        phone: guest.phone || null
      });
    }

    results.imported = results.guests.length;
    results.failed = results.total - results.imported;

    return results;
  }

  async exportGuests(eventId: string, options: any): Promise<any> {
    // In a real application, this would export guests as CSV
    // For now, return a placeholder response
    
    const { format, rsvpStatus, includeNotes } = options;
    
    // Validate format if provided
    if (format && !['csv', 'xlsx'].includes(format)) {
      throw new Error('Format must be either "csv" or "xlsx"');
    }

    // Return placeholder CSV content
    const csvContent = 'firstName,lastName,email,phone,rsvpStatus,plusOnes,segment,dietaryRestrictions,table,notes\n' +
      'Alice,Johnson,alice@example.com,+1234567890,yes,1,friends,vegetarian,Table 1,Bringing plus one\n' +
      'Bob,Smith,bob@example.com,+0987654321,pending,0,family,,,'; // Add more rows as needed

    return {
      content: csvContent,
      filename: `event-guests-${eventId}.${format || 'csv'}`,
      mimeType: format === 'xlsx' ? 
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 
        'text/csv'
    };
  }

  async updateRsvp(guestId: string, data: any): Promise<any> {
    // In a real application, this would update RSVP status
    // For now, return a placeholder response
    
    if (!data.rsvpStatus || !['yes', 'no'].includes(data.rsvpStatus)) {
      throw new Error('RSVP status must be either "yes" or "no"');
    }
    
    // Validate plus ones if RSVP is yes
    if (data.rsvpStatus === 'yes' && data.plusOnes !== undefined && data.plusOnes < 0) {
      throw new Error('Plus ones cannot be negative');
    }
    
    // Validate dietary restrictions length if provided
    if (data.dietaryRestrictions && data.dietaryRestrictions.length > 500) {
      throw new Error('Dietary restrictions must be less than 500 characters');
    }
    
    // Validate message length if provided
    if (data.message && data.message.length > 500) {
      throw new Error('Message must be less than 500 characters');
    }

    return {
      guestId,
      rsvpStatus: data.rsvpStatus,
      plusOnes: data.plusOnes || 0,
      dietaryRestrictions: data.dietaryRestrictions || null,
      message: data.message || null,
      updatedAt: new Date()
    };
  }

  async getRsvpStats(eventId: string): Promise<any> {
    // In a real application, this would fetch RSVP statistics
    // For now, return a placeholder response
    
    return {
      eventId,
      summary: {
        totalInvited: 100,
        totalAttending: 85, // Includes plus ones
        rsvpYes: 65,
        rsvpNo: 15,
        rsvpPending: 20,
        responseRate: 80 // Percentage
      },
      bySegment: [
        {
          segment: 'family',
          invited: 40,
          yes: 35,
          no: 3,
          pending: 2
        },
        {
          segment: 'friends',
          invited: 50,
          yes: 25,
          no: 10,
          pending: 15
        },
        {
          segment: 'work',
          invited: 10,
          yes: 5,
          no: 2,
          pending: 3
        }
      ],
      dietaryRestrictions: [
        {
          restriction: 'vegetarian',
          count: 8
        },
        {
          restriction: 'gluten-free',
          count: 5
        },
        {
          restriction: 'nut allergies',
          count: 2
        }
      ],
      createdAt: new Date()
    };
  }

  async getGuest(guestId: string): Promise<any> {
    // In a real application, this would fetch a specific guest
    // For now, return a placeholder response
    
    return {
      guestId,
      firstName: 'Alice',
      lastName: 'Johnson',
      email: 'alice@example.com',
      phone: '+1234567890',
      rsvpStatus: 'yes',
      plusOnes: 1,
      segment: 'friends',
      dietaryRestrictions: 'vegetarian',
      notes: 'Bringing plus one',
      table: 'Table 1',
      invitationSent: true,
      invitationSentAt: new Date(Date.now() - 86400000), // 1 day ago
      rsvpAt: new Date(Date.now() - 43200000), // 12 hours ago
      createdAt: new Date(Date.now() - 86400000), // 1 day ago
      updatedAt: new Date()
    };
  }

  async removeGuest(guestId: string): Promise<any> {
    // This is an alias for deleteGuest
    return await this.deleteGuest(guestId);
  }

  async getEventGuests(eventId: string, options: any): Promise<any> {
    // This is an alias for getGuests but with different parameter handling
    return await this.getGuests(eventId, options);
  }
}