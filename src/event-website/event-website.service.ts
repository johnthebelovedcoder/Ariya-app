import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { Event } from '../database/entities/event.entity';

@Injectable()
export class EventWebsiteService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
  ) {}

  async getWebsite(eventId: string): Promise<any> {
    // In a real application, this would fetch the event website details
    // For now, return a placeholder response
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }

    return {
      websiteId: 'website-' + eventId,
      eventId,
      eventName: event.name,
      eventDate: event.date,
      eventLocation: {
        venue: 'Grand Hotel',
        address: '123 Main St',
        city: 'New York',
        state: 'NY'
      },
      couple: {
        person1: {
          firstName: 'John',
          lastName: 'Doe',
          bio: 'Software engineer who loves hiking',
          imageUrl: 'https://example.com/john.jpg'
        },
        person2: {
          firstName: 'Jane',
          lastName: 'Smith',
          bio: 'Artist who enjoys painting landscapes',
          imageUrl: 'https://example.com/jane.jpg'
        }
      },
      design: {
        theme: 'elegant',
        colors: {
          primary: '#8B0000',
          secondary: '#FFD700',
          accent: '#FFFFFF'
        },
        fontFamily: 'Playfair Display',
        customCss: '.header { background-color: #8B0000; }'
      },
      sections: {
        hero: {
          enabled: true,
          title: 'John & Jane',
          subtitle: 'Are getting married!',
          date: 'December 25, 2024',
          location: 'Grand Hotel, New York',
          backgroundImage: 'https://example.com/hero-bg.jpg',
          countdownEnabled: true
        },
        story: {
          enabled: true,
          title: 'Our Love Story',
          content: 'John and Jane met at a coffee shop...',
          images: [
            'https://example.com/story1.jpg',
            'https://example.com/story2.jpg'
          ]
        },
        event: {
          enabled: true,
          title: 'The Celebration',
          details: [
            {
              name: 'Ceremony',
              time: '4:00 PM',
              location: 'Grand Hotel Garden',
              description: 'Join us for our wedding ceremony'
            },
            {
              name: 'Reception',
              time: '6:00 PM',
              location: 'Grand Hotel Ballroom',
              description: 'Dinner and dancing to follow'
            }
          ]
        },
        gallery: {
          enabled: true,
          title: 'Gallery',
          images: [
            'https://example.com/gallery1.jpg',
            'https://example.com/gallery2.jpg'
          ]
        },
        rsvp: {
          enabled: true,
          title: 'RSVP',
          description: 'Please let us know if you can join us!',
          deadline: '2024-12-01'
        },
        registry: {
          enabled: true,
          title: 'Registry',
          description: 'Your presence is our present, but if you wish...',
          links: [
            {
              store: 'Amazon',
              url: 'https://amazon.com/registry/johnandjane',
              logo: 'https://example.com/amazon-logo.png'
            }
          ]
        },
        accommodation: {
          enabled: true,
          title: 'Accommodation',
          description: 'Recommended hotels near the venue',
          hotels: [
            {
              name: 'Grand Hotel',
              address: '123 Main St, New York, NY',
              phone: '+1234567890',
              website: 'https://grandhotel.com',
              specialRate: '$200/night'
            }
          ]
        },
        faq: {
          enabled: true,
          title: 'FAQ',
          questions: [
            {
              question: 'What should I wear?',
              answer: 'Formal attire is recommended.'
            }
          ]
        }
      },
      settings: {
        allowComments: true,
        allowPhotos: true,
        passwordProtected: false,
        customDomain: 'johnandjane.wedding',
        seo: {
          title: 'John & Jane\'s Wedding',
          description: 'Wedding website for John & Jane',
          keywords: 'wedding, john, jane, new york'
        }
      },
      stats: {
        visitors: 1250,
        rsvps: 85,
        comments: 42,
        photos: 15
      },
      createdAt: new Date(Date.now() - 86400000), // 1 day ago
      updatedAt: new Date(Date.now() - 43200000) // 12 hours ago
    };
  }

  async createWebsite(eventId: string, data: any): Promise<any> {
    // In a real application, this would create a new event website
    // For now, return a placeholder response
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if website already exists
    // In a real app, we'd query the database
    
    // Validate design if provided
    if (data.design) {
      if (data.design.colors) {
        // Validate hex colors
        const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
        if (data.design.colors.primary && !hexColorRegex.test(data.design.colors.primary)) {
          throw new Error('Primary color must be a valid hex color');
        }
        if (data.design.colors.secondary && !hexColorRegex.test(data.design.colors.secondary)) {
          throw new Error('Secondary color must be a valid hex color');
        }
        if (data.design.colors.accent && !hexColorRegex.test(data.design.colors.accent)) {
          throw new Error('Accent color must be a valid hex color');
        }
      }
    }

    return {
      websiteId: 'website-' + Date.now(),
      eventId,
      eventName: event.name,
      design: data.design || {
        theme: 'elegant',
        colors: {
          primary: '#8B0000',
          secondary: '#FFD700'
        },
        fontFamily: 'Playfair Display'
      },
      sections: data.sections || {
        hero: {
          enabled: true,
          title: 'John & Jane',
          subtitle: 'Are getting married!'
        }
      },
      createdAt: new Date()
    };
  }

  async updateWebsite(eventId: string, data: any): Promise<any> {
    // In a real application, this would update the event website
    // For now, return a placeholder response
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if website exists
    // In a real app, we'd query the database
    
    // Validate design if provided
    if (data.design) {
      if (data.design.colors) {
        // Validate hex colors
        const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
        if (data.design.colors.primary && !hexColorRegex.test(data.design.colors.primary)) {
          throw new Error('Primary color must be a valid hex color');
        }
        if (data.design.colors.secondary && !hexColorRegex.test(data.design.colors.secondary)) {
          throw new Error('Secondary color must be a valid hex color');
        }
      }
    }

    return {
      websiteId: 'website-' + eventId,
      eventId,
      design: data.design || {
        theme: 'modern',
        colors: {
          primary: '#00008B',
          secondary: '#00CED1'
        },
        fontFamily: 'Montserrat'
      },
      sections: data.sections || {
        hero: {
          enabled: true,
          title: 'Updated Title',
          subtitle: 'Updated Subtitle'
        }
      },
      updatedAt: new Date()
    };
  }

  async deleteWebsite(eventId: string): Promise<any> {
    // In a real application, this would delete the event website
    // For now, return a placeholder response
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if website exists
    // In a real app, we'd query the database

    return {
      message: 'Event website deleted successfully',
      websiteId: 'website-' + eventId
    };
  }

  async getAnalytics(eventId: string, options: any): Promise<any> {
    // In a real application, this would fetch website analytics
    // For now, return a placeholder response
    
    const { startDate, endDate } = options;
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if website exists
    // In a real app, we'd query the database

    return {
      period: {
        startDate: startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        endDate: endDate || new Date()
      },
      visitors: {
        total: 1250,
        unique: 850,
        returning: 400,
        trend: 15.2
      },
      pageViews: {
        total: 3200,
        averagePerVisitor: 2.56,
        popularPages: [
          { page: '/', views: 1250 },
          { page: '/story', views: 650 },
          { page: '/gallery', views: 520 }
        ]
      },
      deviceBreakdown: {
        desktop: 65,
        mobile: 30,
        tablet: 5
      },
      trafficSources: {
        direct: 45,
        social: 35,
        search: 15,
        referral: 5
      },
      rsvps: {
        total: 85,
        pending: 12,
        confirmed: 73,
        declined: 0,
        trend: 8.5
      },
      engagement: {
        avgTimeOnSite: '3 minutes 42 seconds',
        bounceRate: 22.5,
        pagesPerVisit: 2.56
      },
      visitorsOverTime: [
        { date: '2022-12-01', visitors: 25 },
        { date: '2022-12-02', visitors: 32 }
      ],
      rsvpsOverTime: [
        { date: '2022-12-01', rsvps: 2 },
        { date: '2022-12-02', rsvps: 3 }
      ]
    };
  }

  async getComments(eventId: string, options: any): Promise<any> {
    // In a real application, this would fetch website comments
    // For now, return a placeholder response
    
    const { page, limit, approvedOnly } = options;
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if website exists
    // In a real app, we'd query the database

    // Return placeholder comments
    const allComments = [
      {
        commentId: 'comment1',
        author: {
          firstName: 'Alice',
          lastName: 'Johnson',
          initial: 'AJ'
        },
        content: 'Congratulations! Wishing you a lifetime of happiness!',
        isApproved: true,
        createdAt: new Date(Date.now() - 86400000) // 1 day ago
      },
      {
        commentId: 'comment2',
        author: {
          firstName: 'Bob',
          lastName: 'Smith',
          initial: 'BS'
        },
        content: 'So excited for your special day!',
        isApproved: true,
        createdAt: new Date(Date.now() - 43200000) // 12 hours ago
      }
    ];

    // Apply filters
    let filteredComments = allComments;
    if (approvedOnly) {
      filteredComments = filteredComments.filter(comment => comment.isApproved);
    }

    // Apply pagination
    const total = filteredComments.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedComments = filteredComments.slice(start, end);

    // Calculate stats
    const approvedCount = allComments.filter(c => c.isApproved).length;
    const pendingCount = allComments.length - approvedCount;

    return {
      comments: paginatedComments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      stats: {
        total: allComments.length,
        approved: approvedCount,
        pending: pendingCount
      }
    };
  }

  async addComment(eventId: string, data: any): Promise<any> {
    // In a real application, this would add a new comment
    // For now, return a placeholder response
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if website exists
    // In a real app, we'd query the database
    
    // Validate required fields
    if (!data.firstName || data.firstName.length > 50) {
      throw new Error('First name is required and must be less than 50 characters');
    }
    if (!data.lastName || data.lastName.length > 50) {
      throw new Error('Last name is required and must be less than 50 characters');
    }
    if (!data.email || !data.email.includes('@')) {
      throw new Error('Valid email is required');
    }
    if (!data.content || data.content.length < 10 || data.content.length > 500) {
      throw new Error('Content is required and must be between 10 and 500 characters');
    }

    return {
      commentId: 'comment-' + Date.now(),
      author: {
        firstName: data.firstName,
        lastName: data.lastName,
        initial: data.firstName.charAt(0) + data.lastName.charAt(0)
      },
      content: data.content,
      isApproved: false, // Comments require approval
      createdAt: new Date()
    };
  }

  async approveComment(eventId: string, commentId: string): Promise<any> {
    // In a real application, this would approve a comment
    // For now, return a placeholder response
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if website exists
    // In a real app, we'd query the database
    
    // Check if comment exists
    // In a real app, we'd query the database

    return {
      commentId,
      isApproved: true,
      approvedAt: new Date()
    };
  }

  async deleteComment(eventId: string, commentId: string): Promise<any> {
    // In a real application, this would delete a comment
    // For now, return a placeholder response
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if website exists
    // In a real app, we'd query the database
    
    // Check if comment exists
    // In a real app, we'd query the database

    return {
      message: 'Comment deleted successfully',
      commentId
    };
  }

  async getPhotos(eventId: string, options: any): Promise<any> {
    // In a real application, this would fetch website photos
    // For now, return a placeholder response
    
    const { page, limit, approvedOnly } = options;
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if website exists
    // In a real app, we'd query the database

    // Return placeholder photos
    const allPhotos = [
      {
        photoId: 'photo1',
        url: 'https://example.com/photo1.jpg',
        thumbnailUrl: 'https://example.com/photo1_thumb.jpg',
        caption: 'The happy couple',
        uploadedBy: {
          firstName: 'Alice',
          lastName: 'Johnson',
          initial: 'AJ'
        },
        isApproved: true,
        likes: 24,
        createdAt: new Date(Date.now() - 86400000) // 1 day ago
      },
      {
        photoId: 'photo2',
        url: 'https://example.com/photo2.jpg',
        thumbnailUrl: 'https://example.com/photo2_thumb.jpg',
        caption: 'Beautiful ceremony',
        uploadedBy: {
          firstName: 'Bob',
          lastName: 'Smith',
          initial: 'BS'
        },
        isApproved: true,
        likes: 18,
        createdAt: new Date(Date.now() - 43200000) // 12 hours ago
      }
    ];

    // Apply filters
    let filteredPhotos = allPhotos;
    if (approvedOnly) {
      filteredPhotos = filteredPhotos.filter(photo => photo.isApproved);
    }

    // Apply pagination
    const total = filteredPhotos.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedPhotos = filteredPhotos.slice(start, end);

    // Calculate stats
    const approvedCount = allPhotos.filter(p => p.isApproved).length;
    const pendingCount = allPhotos.length - approvedCount;

    return {
      photos: paginatedPhotos,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      stats: {
        total: allPhotos.length,
        approved: approvedCount,
        pending: pendingCount
      }
    };
  }

  async uploadPhoto(eventId: string, data: any): Promise<any> {
    // In a real application, this would upload a photo
    // For now, return a placeholder response
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if website exists
    // In a real app, we'd query the database
    
    // Validate required fields
    if (!data.firstName || data.firstName.length > 50) {
      throw new Error('First name is required and must be less than 50 characters');
    }
    if (!data.lastName || data.lastName.length > 50) {
      throw new Error('Last name is required and must be less than 50 characters');
    }
    if (!data.email || !data.email.includes('@')) {
      throw new Error('Valid email is required');
    }
    if (data.caption && data.caption.length > 200) {
      throw new Error('Caption must be less than 200 characters');
    }
    
    // In a real app, we'd validate and process the uploaded file

    return {
      photoId: 'photo-' + Date.now(),
      url: 'https://example.com/photo-new.jpg',
      thumbnailUrl: 'https://example.com/photo-new_thumb.jpg',
      caption: data.caption || '',
      uploadedBy: {
        firstName: data.firstName,
        lastName: data.lastName,
        initial: data.firstName.charAt(0) + data.lastName.charAt(0)
      },
      isApproved: false, // Photos require approval
      createdAt: new Date()
    };
  }

  async approvePhoto(eventId: string, photoId: string): Promise<any> {
    // In a real application, this would approve a photo
    // For now, return a placeholder response
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if website exists
    // In a real app, we'd query the database
    
    // Check if photo exists
    // In a real app, we'd query the database

    return {
      photoId,
      isApproved: true,
      approvedAt: new Date()
    };
  }

  async deletePhoto(eventId: string, photoId: string): Promise<any> {
    // In a real application, this would delete a photo
    // For now, return a placeholder response
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if website exists
    // In a real app, we'd query the database
    
    // Check if photo exists
    // In a real app, we'd query the database

    return {
      message: 'Photo deleted successfully',
      photoId
    };
  }

  async submitRsvp(eventId: string, data: any): Promise<any> {
    // In a real application, this would submit an RSVP
    // For now, return a placeholder response
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if website exists
    // In a real app, we'd query the database
    
    // Validate required fields
    if (!data.firstName || data.firstName.length > 50) {
      throw new Error('First name is required and must be less than 50 characters');
    }
    if (!data.lastName || data.lastName.length > 50) {
      throw new Error('Last name is required and must be less than 50 characters');
    }
    if (!data.email || !data.email.includes('@')) {
      throw new Error('Valid email is required');
    }
    if (typeof data.attending !== 'boolean') {
      throw new Error('Attendance status is required');
    }
    if (typeof data.guests !== 'number' || data.guests < 0) {
      throw new Error('Number of guests must be a non-negative number');
    }
    if (data.dietaryRestrictions && data.dietaryRestrictions.length > 200) {
      throw new Error('Dietary restrictions must be less than 200 characters');
    }
    if (data.message && data.message.length > 500) {
      throw new Error('Message must be less than 500 characters');
    }

    return {
      rsvpId: 'rsvp-' + Date.now(),
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone || null,
      attending: data.attending,
      guests: data.guests,
      dietaryRestrictions: data.dietaryRestrictions || null,
      message: data.message || null,
      submittedAt: new Date()
    };
  }

  async getRsvps(eventId: string, options: any): Promise<any> {
    // In a real application, this would fetch RSVPs
    // For now, return a placeholder response
    
    const { attending, page, limit } = options;
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if website exists
    // In a real app, we'd query the database

    // Return placeholder RSVPs
    const allRsvps = [
      {
        rsvpId: 'rsvp1',
        firstName: 'Alice',
        lastName: 'Johnson',
        email: 'alice@example.com',
        phone: '+1234567890',
        attending: true,
        guests: 1,
        dietaryRestrictions: 'Vegetarian',
        message: 'So excited to celebrate with you!',
        submittedAt: new Date(Date.now() - 86400000) // 1 day ago
      },
      {
        rsvpId: 'rsvp2',
        firstName: 'Bob',
        lastName: 'Smith',
        email: 'bob@example.com',
        phone: '+0987654321',
        attending: false,
        guests: 0,
        dietaryRestrictions: null,
        message: 'Sorry, can\'t make it this time.',
        submittedAt: new Date(Date.now() - 43200000) // 12 hours ago
      }
    ];

    // Apply filters
    let filteredRsvps = allRsvps;
    if (attending === true) {
      filteredRsvps = filteredRsvps.filter(rsvp => rsvp.attending === true);
    } else if (attending === false) {
      filteredRsvps = filteredRsvps.filter(rsvp => rsvp.attending === false);
    }

    // Apply pagination
    const total = filteredRsvps.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedRsvps = filteredRsvps.slice(start, end);

    // Calculate summary
    const attendingRsvps = allRsvps.filter(r => r.attending);
    const notAttendingRsvps = allRsvps.filter(r => !r.attending);
    const totalGuests = attendingRsvps.reduce((sum, r) => sum + 1 + r.guests, 0);
    
    // Collect dietary restrictions
    const dietaryRestrictionsMap = {};
    attendingRsvps.forEach(rsvp => {
      if (rsvp.dietaryRestrictions) {
        const restriction = rsvp.dietaryRestrictions;
        dietaryRestrictionsMap[restriction] = (dietaryRestrictionsMap[restriction] || 0) + 1;
      }
    });
    
    const dietaryRestrictions = Object.entries(dietaryRestrictionsMap).map(([restriction, count]) => ({
      restriction,
      count
    }));

    return {
      rsvps: paginatedRsvps,
      summary: {
        total: allRsvps.length,
        attending: attendingRsvps.length,
        notAttending: notAttendingRsvps.length,
        totalGuests,
        dietaryRestrictions
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async exportRsvps(eventId: string, options: any): Promise<any> {
    // In a real application, this would export RSVPs as CSV/XLSX
    // For now, return a placeholder response
    
    const { format, attending } = options;
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if website exists
    // In a real app, we'd query the database

    // Validate format
    if (format && !['csv', 'xlsx'].includes(format)) {
      throw new Error('Format must be either "csv" or "xlsx"');
    }

    return {
      message: `RSVPs exported successfully as ${format || 'csv'}`,
      eventId,
      format: format || 'csv',
      filename: `event-rsvps-${eventId}.${format || 'csv'}`
    };
  }
}