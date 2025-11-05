import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { EventWebsiteService } from './event-website.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Event Website')
@Controller('api/v1/event-website')
export class EventWebsiteController {
  constructor(private readonly eventWebsiteService: EventWebsiteService) {}

  @Get(':eventId')
  @ApiOperation({ summary: 'Get event website details' })
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Event website details retrieved successfully',
    schema: {
      example: {
        websiteId: 'website1',
        eventId: 'event1',
        eventName: 'John & Jane\'s Wedding',
        eventDate: '2024-12-25',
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
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Event website not found' })
  async getWebsite(@Param('eventId') eventId: string) {
    return await this.eventWebsiteService.getWebsite(eventId);
  }

  @Post(':eventId')
  @ApiOperation({ summary: 'Create event website' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        design: {
          type: 'object',
          properties: {
            theme: { type: 'string', description: 'Design theme' },
            colors: {
              type: 'object',
              properties: {
                primary: { type: 'string', format: 'hex-color' },
                secondary: { type: 'string', format: 'hex-color' },
                accent: { type: 'string', format: 'hex-color' }
              }
            },
            fontFamily: { type: 'string' },
            customCss: { type: 'string' }
          }
        },
        sections: {
          type: 'object',
          properties: {
            hero: {
              type: 'object',
              properties: {
                enabled: { type: 'boolean' },
                title: { type: 'string' },
                subtitle: { type: 'string' },
                date: { type: 'string' },
                location: { type: 'string' },
                backgroundImage: { type: 'string', format: 'uri' },
                countdownEnabled: { type: 'boolean' }
              }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Event website created successfully',
    schema: {
      example: {
        websiteId: 'website-new',
        eventId: 'event1',
        eventName: 'John & Jane\'s Wedding',
        design: {
          theme: 'elegant',
          colors: {
            primary: '#8B0000',
            secondary: '#FFD700'
          },
          fontFamily: 'Playfair Display'
        },
        sections: {
          hero: {
            enabled: true,
            title: 'John & Jane',
            subtitle: 'Are getting married!'
          }
        },
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 409, description: 'Website already exists' })
  async createWebsite(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.eventWebsiteService.createWebsite(eventId, body);
  }

  @Put(':eventId')
  @ApiOperation({ summary: 'Update event website' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        design: {
          type: 'object',
          properties: {
            theme: { type: 'string' },
            colors: {
              type: 'object',
              properties: {
                primary: { type: 'string', format: 'hex-color' },
                secondary: { type: 'string', format: 'hex-color' }
              }
            },
            fontFamily: { type: 'string' }
          }
        },
        sections: {
          type: 'object',
          properties: {
            hero: {
              type: 'object',
              properties: {
                enabled: { type: 'boolean' },
                title: { type: 'string' },
                subtitle: { type: 'string' }
              }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Event website updated successfully',
    schema: {
      example: {
        websiteId: 'website1',
        eventId: 'event1',
        design: {
          theme: 'modern',
          colors: {
            primary: '#00008B',
            secondary: '#00CED1'
          },
          fontFamily: 'Montserrat'
        },
        sections: {
          hero: {
            enabled: true,
            title: 'Updated Title',
            subtitle: 'Updated Subtitle'
          }
        },
        updatedAt: '2023-01-02T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Website not found' })
  async updateWebsite(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.eventWebsiteService.updateWebsite(eventId, body);
  }

  @Delete(':eventId')
  @ApiOperation({ summary: 'Delete event website' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Event website deleted successfully',
    schema: {
      example: {
        message: 'Event website deleted successfully',
        websiteId: 'website1'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Website not found' })
  async deleteWebsite(@Param('eventId') eventId: string) {
    return await this.eventWebsiteService.deleteWebsite(eventId);
  }

  @Get(':eventId/analytics')
  @ApiOperation({ summary: 'Get event website analytics' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiQuery({ name: 'startDate', required: false, type: String, format: 'date', description: 'Analytics start date, default: 30 days ago' })
  @ApiQuery({ name: 'endDate', required: false, type: String, format: 'date', description: 'Analytics end date, default: today' })
  @ApiResponse({ 
    status: 200, 
    description: 'Analytics retrieved successfully',
    schema: {
      example: {
        period: {
          startDate: '2022-12-01',
          endDate: '2022-12-31'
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
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Website not found' })
  async getAnalytics(
    @Param('eventId') eventId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const options = {
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null
    };
    return await this.eventWebsiteService.getAnalytics(eventId, options);
  }

  @Get(':eventId/comments')
  @ApiOperation({ summary: 'Get event website comments' })
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Default: 1' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Default: 20, Max: 50' })
  @ApiQuery({ name: 'approvedOnly', required: false, type: Boolean, description: 'Default: true' })
  @ApiResponse({ 
    status: 200, 
    description: 'Comments retrieved successfully',
    schema: {
      example: {
        comments: [
          {
            commentId: 'comment1',
            author: {
              firstName: 'Alice',
              lastName: 'Johnson',
              initial: 'AJ'
            },
            content: 'Congratulations! Wishing you a lifetime of happiness!',
            isApproved: true,
            createdAt: '2023-01-01T10:00:00.000Z'
          }
        ],
        pagination: {
          page: 1,
          limit: 20,
          total: 42,
          totalPages: 3
        },
        stats: {
          total: 42,
          approved: 38,
          pending: 4
        }
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Website not found' })
  async getComments(
    @Param('eventId') eventId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('approvedOnly') approvedOnly?: boolean,
  ) {
    const options = {
      page: page ? Number(page) : 1,
      limit: limit ? Math.min(Number(limit), 50) : 20,
      approvedOnly: approvedOnly !== false // Default to true
    };
    return await this.eventWebsiteService.getComments(eventId, options);
  }

  @Post(':eventId/comments')
  @ApiOperation({ summary: 'Add comment to event website' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        firstName: { type: 'string', maxLength: 50, description: 'Required' },
        lastName: { type: 'string', maxLength: 50, description: 'Required' },
        email: { type: 'string', format: 'email', description: 'Required' },
        content: { type: 'string', minLength: 10, maxLength: 500, description: 'Required' },
        isAttending: { type: 'boolean', description: 'Optional' }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Comment added successfully',
    schema: {
      example: {
        commentId: 'comment-new',
        author: {
          firstName: 'Alice',
          lastName: 'Johnson',
          initial: 'AJ'
        },
        content: 'Congratulations! Beautiful website!',
        isApproved: false,
        createdAt: '2023-01-01T15:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 404, description: 'Website not found' })
  @ApiResponse({ status: 409, description: 'Duplicate comment' })
  async addComment(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.eventWebsiteService.addComment(eventId, body);
  }

  @Put(':eventId/comments/:commentId/approve')
  @ApiOperation({ summary: 'Approve comment (event owner only)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiParam({ name: 'commentId', description: 'Comment ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Comment approved successfully',
    schema: {
      example: {
        commentId: 'comment1',
        isApproved: true,
        approvedAt: '2023-01-01T16:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Comment not found' })
  async approveComment(
    @Param('eventId') eventId: string,
    @Param('commentId') commentId: string,
  ) {
    return await this.eventWebsiteService.approveComment(eventId, commentId);
  }

  @Delete(':eventId/comments/:commentId')
  @ApiOperation({ summary: 'Delete comment (event owner or comment author)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiParam({ name: 'commentId', description: 'Comment ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Comment deleted successfully',
    schema: {
      example: {
        message: 'Comment deleted successfully',
        commentId: 'comment1'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Comment not found' })
  async deleteComment(
    @Param('eventId') eventId: string,
    @Param('commentId') commentId: string,
  ) {
    return await this.eventWebsiteService.deleteComment(eventId, commentId);
  }

  @Get(':eventId/photos')
  @ApiOperation({ summary: 'Get event website photo gallery' })
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Default: 1' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Default: 20, Max: 50' })
  @ApiQuery({ name: 'approvedOnly', required: false, type: Boolean, description: 'Default: true' })
  @ApiResponse({ 
    status: 200, 
    description: 'Photos retrieved successfully',
    schema: {
      example: {
        photos: [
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
            createdAt: '2023-01-01T12:00:00.000Z'
          }
        ],
        pagination: {
          page: 1,
          limit: 20,
          total: 15,
          totalPages: 1
        },
        stats: {
          total: 15,
          approved: 14,
          pending: 1
        }
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Website not found' })
  async getPhotos(
    @Param('eventId') eventId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('approvedOnly') approvedOnly?: boolean,
  ) {
    const options = {
      page: page ? Number(page) : 1,
      limit: limit ? Math.min(Number(limit), 50) : 20,
      approvedOnly: approvedOnly !== false // Default to true
    };
    return await this.eventWebsiteService.getPhotos(eventId, options);
  }

  @Post(':eventId/photos')
  @ApiOperation({ summary: 'Upload photo to event website' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        photo: { type: 'string', format: 'binary', description: 'Photo file (JPEG, PNG, max 10MB)' },
        caption: { type: 'string', maxLength: 200, description: 'Optional' },
        firstName: { type: 'string', maxLength: 50, description: 'Required for attribution' },
        lastName: { type: 'string', maxLength: 50, description: 'Required for attribution' },
        email: { type: 'string', format: 'email', description: 'Required for attribution' }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Photo uploaded successfully',
    schema: {
      example: {
        photoId: 'photo-new',
        url: 'https://example.com/photo-new.jpg',
        thumbnailUrl: 'https://example.com/photo-new_thumb.jpg',
        caption: 'Beautiful moment captured',
        uploadedBy: {
          firstName: 'Alice',
          lastName: 'Johnson',
          initial: 'AJ'
        },
        isApproved: false,
        createdAt: '2023-01-01T14:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 404, description: 'Website not found' })
  @ApiResponse({ status: 413, description: 'File too large' })
  @ApiResponse({ status: 422, description: 'Invalid file type' })
  async uploadPhoto(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.eventWebsiteService.uploadPhoto(eventId, body);
  }

  @Put(':eventId/photos/:photoId/approve')
  @ApiOperation({ summary: 'Approve photo (event owner only)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiParam({ name: 'photoId', description: 'Photo ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Photo approved successfully',
    schema: {
      example: {
        photoId: 'photo1',
        isApproved: true,
        approvedAt: '2023-01-01T16:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Photo not found' })
  async approvePhoto(
    @Param('eventId') eventId: string,
    @Param('photoId') photoId: string,
  ) {
    return await this.eventWebsiteService.approvePhoto(eventId, photoId);
  }

  @Delete(':eventId/photos/:photoId')
  @ApiOperation({ summary: 'Delete photo (event owner or photo uploader)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiParam({ name: 'photoId', description: 'Photo ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Photo deleted successfully',
    schema: {
      example: {
        message: 'Photo deleted successfully',
        photoId: 'photo1'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Photo not found' })
  async deletePhoto(
    @Param('eventId') eventId: string,
    @Param('photoId') photoId: string,
  ) {
    return await this.eventWebsiteService.deletePhoto(eventId, photoId);
  }

  @Post(':eventId/rsvp')
  @ApiOperation({ summary: 'Submit RSVP through event website' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        firstName: { type: 'string', maxLength: 50, description: 'Required' },
        lastName: { type: 'string', maxLength: 50, description: 'Required' },
        email: { type: 'string', format: 'email', description: 'Required' },
        phone: { type: 'string', description: 'Optional' },
        attending: { type: 'boolean', description: 'Required' },
        guests: { type: 'number', minimum: 0, description: 'Number of additional guests (0 if not attending)' },
        dietaryRestrictions: { type: 'string', maxLength: 200, description: 'Optional' },
        message: { type: 'string', maxLength: 500, description: 'Optional' }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'RSVP submitted successfully',
    schema: {
      example: {
        rsvpId: 'rsvp-new',
        firstName: 'Alice',
        lastName: 'Johnson',
        email: 'alice@example.com',
        attending: true,
        guests: 1,
        dietaryRestrictions: 'Vegetarian',
        message: 'So excited to celebrate with you!',
        submittedAt: '2023-01-01T13:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 404, description: 'Website not found' })
  @ApiResponse({ status: 409, description: 'RSVP already exists' })
  async submitRsvp(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.eventWebsiteService.submitRsvp(eventId, body);
  }

  @Get(':eventId/rsvps')
  @ApiOperation({ summary: 'Get RSVPs (event owner only)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiQuery({ name: 'attending', required: false, type: Boolean, description: 'Filter by attendance' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Default: 1' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Default: 20, Max: 50' })
  @ApiResponse({ 
    status: 200, 
    description: 'RSVPs retrieved successfully',
    schema: {
      example: {
        rsvps: [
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
            submittedAt: '2023-01-01T13:00:00.000Z'
          }
        ],
        summary: {
          total: 85,
          attending: 73,
          notAttending: 12,
          totalGuests: 158,
          dietaryRestrictions: [
            { restriction: 'Vegetarian', count: 8 },
            { restriction: 'Gluten-free', count: 3 }
          ]
        },
        pagination: {
          page: 1,
          limit: 20,
          total: 85,
          totalPages: 5
        }
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Website not found' })
  async getRsvps(
    @Param('eventId') eventId: string,
    @Query('attending') attending?: boolean,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const options = {
      attending: attending === true || attending === false ? attending : null,
      page: page ? Number(page) : 1,
      limit: limit ? Math.min(Number(limit), 50) : 20
    };
    return await this.eventWebsiteService.getRsvps(eventId, options);
  }

  @Get(':eventId/rsvps/export')
  @ApiOperation({ summary: 'Export RSVPs as CSV (event owner only)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'xlsx'], description: 'Default: csv' })
  @ApiQuery({ name: 'attending', required: false, type: Boolean, description: 'Filter by attendance' })
  @ApiResponse({ 
    status: 200, 
    description: 'RSVPs exported successfully',
    headers: {
      'Content-Type': { description: 'text/csv or application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
      'Content-Disposition': { description: 'attachment; filename="event-rsvps-{eventId}.csv"' }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Website not found' })
  async exportRsvps(
    @Param('eventId') eventId: string,
    @Query('format') format?: string,
    @Query('attending') attending?: boolean,
  ) {
    const options = {
      format: format || 'csv',
      attending: attending === true || attending === false ? attending : null
    };
    return await this.eventWebsiteService.exportRsvps(eventId, options);
  }
}