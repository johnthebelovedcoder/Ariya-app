import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, UploadedFile, UseInterceptors } from '@nestjs/common';
import { VendorsService } from './vendors.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody, ApiConsumes, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Vendors')
@Controller('api/v1/vendors')
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  @Get()
  @ApiOperation({ summary: 'Search and filter vendors/venues' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Keyword search in business name, description' })
  @ApiQuery({ name: 'category', required: false, type: String, description: 'Filter by category' })
  @ApiQuery({ name: 'subcategory', required: false, type: String, description: 'Filter by subcategory' })
  @ApiQuery({ name: 'location', required: false, type: String, description: 'City, state, or coordinates' })
  @ApiQuery({ name: 'radius', required: false, type: Number, description: 'Search radius in km, default: 50' })
  @ApiQuery({ name: 'minPrice', required: false, type: Number, description: 'Minimum price range' })
  @ApiQuery({ name: 'maxPrice', required: false, type: Number, description: 'Maximum price range' })
  @ApiQuery({ name: 'minRating', required: false, type: Number, description: 'Minimum rating 1-5' })
  @ApiQuery({ name: 'availableOn', required: false, type: String, format: 'date', description: 'Filter by availability' })
  @ApiQuery({ name: 'features', required: false, type: String, description: 'Specific features, e.g., outdoor_space,parking' })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['relevance', 'rating', 'price_low', 'price_high', 'distance', 'popularity'], description: 'Default: relevance' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Default: 1' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Default: 20, Max: 50' })
  @ApiResponse({ 
    status: 200, 
    description: 'Vendors retrieved successfully',
    schema: {
      example: {
        vendors: [
          {
            vendorId: 'vendor1',
            businessName: 'ABC Photography',
            category: 'Photography',
            subCategories: ['Wedding', 'Portrait'],
            description: 'Professional wedding photography services with artistic flair...',
            location: {
              city: 'New York',
              state: 'NY',
              distance: 12.5
            },
            priceRange: {
              min: 1500,
              max: 5000,
              currency: 'USD'
            },
            rating: 4.8,
            reviewCount: 42,
            thumbnailImage: 'https://example.com/photo.jpg',
            isFeatured: true,
            isPremium: true,
            responseTime: '< 2 hours',
            availability: 'available',
            tags: ['award-winning', 'professional', 'elegant']
          }
        ],
        filters: {
          categories: [
            { name: 'Photography', count: 15 },
            { name: 'Catering', count: 8 },
            { name: 'Venue', count: 12 }
          ],
          priceRanges: [
            { label: '$0-$1000', min: 0, max: 1000, count: 5 },
            { label: '$1000-$3000', min: 1000, max: 3000, count: 12 },
            { label: '$3000+', min: 3000, max: null, count: 8 }
          ],
          ratings: [
            { rating: 5, count: 8 },
            { rating: 4, count: 15 },
            { rating: 3, count: 7 }
          ]
        },
        pagination: {
          page: 1,
          limit: 20,
          total: 25,
          totalPages: 2
        }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Invalid parameters' })
  async findVendors(
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('subcategory') subcategory?: string,
    @Query('location') location?: string,
    @Query('radius') radius?: number,
    @Query('minPrice') minPrice?: number,
    @Query('maxPrice') maxPrice?: number,
    @Query('minRating') minRating?: number,
    @Query('availableOn') availableOn?: string,
    @Query('features') features?: string,
    @Query('sortBy') sortBy?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const options = {
      search: search || '',
      category: category || '',
      subcategory: subcategory || '',
      location: location || '',
      radius: radius ? Number(radius) : 50,
      minPrice: minPrice ? Number(minPrice) : null,
      maxPrice: maxPrice ? Number(maxPrice) : null,
      minRating: minRating ? Number(minRating) : null,
      availableOn: availableOn ? new Date(availableOn) : null,
      features: features ? features.split(',') : [],
      sortBy: sortBy || 'relevance',
      page: page ? Number(page) : 1,
      limit: limit ? Math.min(Number(limit), 50) : 20
    };
    return await this.vendorsService.searchVendors(options);
  }

  @Get(':vendorId')
  @ApiOperation({ summary: 'Get detailed vendor profile' })
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Vendor profile retrieved successfully',
    schema: {
      example: {
        vendorId: 'vendor1',
        businessName: 'ABC Photography',
        category: 'Photography',
        subCategories: ['Wedding', 'Portrait', 'Event'],
        description: 'Full description of photography services...',
        owner: {
          userId: 'user1',
          firstName: 'Jane',
          lastName: 'Smith'
        },
        contact: {
          email: 'contact@abcvendor.com',
          phone: '+1987654321',
          website: 'https://abcvendor.com',
          socialMedia: {
            facebook: 'https://facebook.com/abcvendor',
            instagram: 'https://instagram.com/abcvendor',
            twitter: 'https://twitter.com/abcvendor'
          }
        },
        location: {
          address: '123 Main St',
          city: 'New York',
          state: 'NY',
          country: 'USA',
          zipCode: '10001',
          coordinates: {
            lat: 40.7128,
            lng: -74.0060
          }
        },
        pricing: {
          packages: [
            {
              packageId: 'pkg1',
              name: 'Basic Wedding Package',
              description: '4 hours of coverage with 200 edited photos',
              price: 1500,
              duration: '4 hours',
              includes: ['4 hours coverage', '200 edited photos', 'online gallery']
            }
          ],
          hourlyRate: 300,
          currency: 'USD'
        },
        portfolio: [
          {
            mediaId: 'media1',
            type: 'image',
            url: 'https://example.com/portfolio1.jpg',
            caption: 'Wedding ceremony',
            order: 1
          }
        ],
        faqs: [
          {
            question: 'How far in advance should I book?',
            answer: 'We recommend booking 6-12 months in advance for weddings.'
          }
        ],
        features: ['outdoor_space', 'parking', 'indoor_venue'],
        rating: {
          average: 4.8,
          total: 42,
          breakdown: {
            5: 30,
            4: 10,
            3: 2,
            2: 0,
            1: 0
          }
        },
        reviews: [
          {
            reviewId: 'review1',
            author: {
              firstName: 'John',
              lastName: 'Doe',
              initial: 'JD'
            },
            rating: 5,
            comment: 'Absolutely amazing service!',
            eventType: 'wedding',
            createdAt: '2023-01-01T00:00:00.000Z'
          }
        ],
        isPremium: true,
        isFeatured: true,
        isVerified: true,
        responseTime: '1 hour',
        totalBookings: 35,
        yearsInBusiness: 5,
        createdAt: '2018-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Vendor not found' })
  async getVendor(@Param('vendorId') vendorId: string) {
    return await this.vendorsService.getVendor(vendorId);
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get all vendor categories with counts' })
  @ApiResponse({ 
    status: 200, 
    description: 'Categories retrieved successfully',
    schema: {
      example: {
        categories: [
          {
            slug: 'venues',
            name: 'Venues',
            description: 'Event venues and spaces',
            icon: 'building',
            subCategories: [
              { slug: 'wedding-venues', name: 'Wedding Venues' },
              { slug: 'conference-centers', name: 'Conference Centers' }
            ],
            vendorCount: 45
          }
        ]
      }
    }
  })
  async getCategories() {
    return await this.vendorsService.getCategories();
  }

  @Get('featured')
  @ApiOperation({ summary: 'Get featured/promoted vendors' })
  @ApiQuery({ name: 'category', required: false, type: String, description: 'Filter by category' })
  @ApiQuery({ name: 'location', required: false, type: String, description: 'Filter by location' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Default: 10, Max: 20' })
  @ApiResponse({ 
    status: 200, 
    description: 'Featured vendors retrieved successfully',
    schema: {
      example: {
        vendors: [
          {
            vendorId: 'vendor1',
            businessName: 'ABC Photography',
            category: 'Photography',
            description: 'Award-winning wedding photography',
            thumbnailImage: 'https://example.com/photo.jpg',
            rating: 4.8,
            reviewCount: 42,
            location: {
              city: 'New York',
              state: 'NY'
            },
            featuredUntil: '2023-12-31T00:00:00.000Z'
          }
        ]
      }
    }
  })
  async getFeaturedVendors(@Query() query: any) {
    return await this.vendorsService.getFeaturedVendors(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create vendor profile' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        businessName: { type: 'string', maxLength: 200, description: 'Required' },
        category: { type: 'string', description: 'Required, from predefined list' },
        description: { type: 'string', maxLength: 2000, description: 'Required, max 2000 chars' },
        contact: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email' },
            phone: { type: 'string' },
            website: { type: 'string', format: 'uri' },
            socialMedia: {
              type: 'object',
              properties: {
                facebook: { type: 'string', format: 'uri' },
                instagram: { type: 'string', format: 'uri' },
                twitter: { type: 'string', format: 'uri' }
              }
            }
          }
        },
        location: {
          type: 'object',
          properties: {
            address: { type: 'string' },
            city: { type: 'string' },
            state: { type: 'string' },
            country: { type: 'string' },
            zipCode: { type: 'string' },
            coordinates: {
              type: 'object',
              properties: {
                lat: { type: 'number' },
                lng: { type: 'number' }
              }
            }
          }
        },
        yearsInBusiness: { type: 'number', description: 'Optional' }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Vendor profile created successfully',
    schema: {
      example: {
        vendorId: 'vendor-new',
        businessName: 'New Vendor',
        category: 'Photography',
        description: 'New photography services',
        contact: {
          email: 'new@vendor.com',
          phone: '+1234567890'
        },
        location: {
          city: 'New York',
          state: 'NY'
        },
        status: 'pending_approval',
        profileComplete: 75,
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden (not vendor)' })
  @ApiResponse({ status: 409, description: 'Business name exists' })
  async createVendor(@Body() body: any) {
    return await this.vendorsService.createVendor(body);
  }

  @Put(':vendorId')
  @ApiOperation({ summary: 'Update vendor profile' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        businessName: { type: 'string', maxLength: 200, description: 'Optional' },
        description: { type: 'string', maxLength: 2000, description: 'Optional' },
        contact: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email' },
            phone: { type: 'string' },
            website: { type: 'string', format: 'uri' },
            socialMedia: {
              type: 'object',
              properties: {
                facebook: { type: 'string', format: 'uri' },
                instagram: { type: 'string', format: 'uri' },
                twitter: { type: 'string', format: 'uri' }
              }
            }
          }
        },
        location: {
          type: 'object',
          properties: {
            address: { type: 'string' },
            city: { type: 'string' },
            state: { type: 'string' },
            country: { type: 'string' },
            zipCode: { type: 'string' },
            coordinates: {
              type: 'object',
              properties: {
                lat: { type: 'number' },
                lng: { type: 'number' }
              }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Vendor profile updated successfully',
    schema: {
      example: {
        vendorId: 'vendor1',
        businessName: 'Updated Vendor Name',
        description: 'Updated description',
        contact: {
          email: 'updated@vendor.com',
          phone: '+1987654321'
        },
        location: {
          city: 'Los Angeles',
          state: 'CA'
        },
        profileComplete: 85,
        updatedAt: '2023-01-02T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Vendor not found' })
  async updateVendor(@Param('vendorId') vendorId: string, @Body() body: any) {
    return await this.vendorsService.updateVendor(vendorId, body);
  }

  @Delete(':vendorId')
  @ApiOperation({ summary: 'Delete vendor profile' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        password: { type: 'string', description: 'Required for confirmation' },
        reason: { type: 'string', description: 'Optional' }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Vendor profile deleted successfully',
    schema: {
      example: {
        message: 'Vendor profile deleted successfully',
        vendorId: 'vendor1'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Wrong password' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Vendor not found' })
  async deleteVendor(@Param('vendorId') vendorId: string, @Body() body: any) {
    return await this.vendorsService.deleteVendor(vendorId, body);
  }

  @Post(':vendorId/portfolio')
  @ApiOperation({ summary: 'Upload portfolio media (images/videos)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        caption: { type: 'string', description: 'Optional' },
        order: { type: 'number', description: 'Optional, for display order' }
      },
    },
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Portfolio item uploaded successfully',
    schema: {
      example: {
        mediaId: 'media-new',
        type: 'image',
        url: 'https://cdn.example.com/portfolio/new-image.jpg',
        thumbnailUrl: 'https://cdn.example.com/portfolio/new-image_thumb.jpg',
        caption: 'Beautiful wedding photo',
        order: 1,
        uploadedAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Invalid file' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 413, description: 'File too large' })
  @ApiResponse({ status: 422, description: 'Max items reached' })
  async uploadPortfolio(@Param('vendorId') vendorId: string, @Body() body: any) {
    return await this.vendorsService.uploadPortfolio(vendorId, body);
  }

  @Delete(':vendorId/portfolio/:mediaId')
  @ApiOperation({ summary: 'Delete portfolio item' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiParam({ name: 'mediaId', description: 'Media ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Portfolio item deleted',
    schema: {
      example: {
        message: 'Portfolio item deleted',
        mediaId: 'media1'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Not found' })
  async deletePortfolioItem(
    @Param('vendorId') vendorId: string,
    @Param('mediaId') mediaId: string,
  ) {
    return await this.vendorsService.deletePortfolioItem(vendorId, mediaId);
  }

  @Put(':vendorId/pricing')
  @ApiOperation({ summary: 'Update pricing information' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        packages: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              packageId: { type: 'string', description: 'Optional, for update' },
              name: { type: 'string', maxLength: 100, description: 'Required' },
              description: { type: 'string', maxLength: 500, description: 'Optional' },
              price: { type: 'number', description: 'Required, positive' },
              duration: { type: 'string', description: 'Optional' },
              includes: { type: 'array', items: { type: 'string' }, description: 'Optional' },
              isPopular: { type: 'boolean', description: 'Optional' }
            }
          }
        },
        hourlyRate: { type: 'number', description: 'Optional, positive' },
        currency: { type: 'string', description: 'Default: USD' }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Pricing updated successfully',
    schema: {
      example: {
        pricing: {
          packages: [
            {
              packageId: 'pkg1',
              name: 'Updated Package',
              description: 'Updated description',
              price: 2000,
              duration: '5 hours',
              includes: ['5 hours coverage', '300 edited photos'],
              isPopular: true
            }
          ],
          hourlyRate: 400,
          currency: 'USD'
        },
        updatedAt: '2023-01-02T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Vendor not found' })
  async updatePricing(@Param('vendorId') vendorId: string, @Body() body: any) {
    return await this.vendorsService.updatePricing(vendorId, body);
  }

  @Get(':vendorId/analytics')
  @ApiOperation({ summary: 'Get vendor performance analytics' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiQuery({ name: 'startDate', required: false, type: String, format: 'date', description: 'Default: 30 days ago' })
  @ApiQuery({ name: 'endDate', required: false, type: String, format: 'date', description: 'Default: today' })
  @ApiResponse({ 
    status: 200, 
    description: 'Analytics retrieved successfully',
    schema: {
      example: {
        period: {
          startDate: '2022-12-01',
          endDate: '2022-12-31'
        },
        profileViews: {
          total: 1250,
          trend: 15.2
        },
        inquiries: {
          total: 45,
          pending: 8,
          responded: 37,
          responseRate: 82.2,
          averageResponseTime: '1.5 hours'
        },
        bookings: {
          total: 28,
          confirmed: 25,
          cancelled: 3,
          conversionRate: 62.2
        },
        revenue: {
          total: 85000,
          depositsReceived: 17000,
          outstanding: 12000
        },
        rating: {
          average: 4.7,
          newReviews: 5
        },
        topEventTypes: [
          { eventType: 'wedding', count: 20 },
          { eventType: 'corporate', count: 5 }
        ],
        viewsOverTime: [
          { date: '2022-12-01', views: 35 },
          { date: '2022-12-02', views: 42 }
        ],
        inquiriesOverTime: [
          { date: '2022-12-01', inquiries: 2 },
          { date: '2022-12-02', inquiries: 3 }
        ]
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Vendor not found' })
  async getAnalytics(
    @Param('vendorId') vendorId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const options = {
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null
    };
    return await this.vendorsService.getAnalytics(vendorId, options);
  }

  @Get(':vendorId/availability')
  @ApiOperation({ summary: 'Get vendor availability calendar' })
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiQuery({ name: 'startDate', required: true, type: String, format: 'date', description: 'Start of date range' })
  @ApiQuery({ name: 'endDate', required: true, type: String, format: 'date', description: 'End of date range' })
  @ApiResponse({ 
    status: 200, 
    description: 'Availability retrieved successfully',
    schema: {
      example: {
        vendorId: 'vendor1',
        dates: [
          {
            date: '2024-12-25',
            status: 'booked',
            slots: [
              {
                startTime: '10:00',
                endTime: '18:00',
                status: 'booked'
              }
            ],
            notes: 'Christmas Day - fully booked'
          }
        ]
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Invalid date range' })
  @ApiResponse({ status: 404, description: 'Vendor not found' })
  async getAvailability(
    @Param('vendorId') vendorId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return await this.vendorsService.getAvailability(vendorId, new Date(startDate), new Date(endDate));
  }

  @Put(':vendorId/availability')
  @ApiOperation({ summary: 'Update availability calendar' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        dates: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              date: { type: 'string', format: 'date' },
              status: { type: 'string', enum: ['available', 'blocked'] },
              slots: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    startTime: { type: 'string', format: 'time' },
                    endTime: { type: 'string', format: 'time' },
                    status: { type: 'string' }
                  }
                }
              },
              notes: { type: 'string' }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Availability updated successfully',
    schema: {
      example: {
        updated: 5,
        availability: [
          { date: '2024-12-25', status: 'blocked' },
          { date: '2024-12-26', status: 'available' }
        ]
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Vendor not found' })
  async updateAvailability(@Param('vendorId') vendorId: string, @Body() body: any) {
    return await this.vendorsService.updateAvailability(vendorId, body);
  }

  @Post(':vendorId/availability/block')
  @ApiOperation({ summary: 'Block specific dates (vacation, maintenance, etc.)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        startDate: { type: 'string', format: 'date' },
        endDate: { type: 'string', format: 'date' },
        reason: { type: 'string' },
        recurring: { type: 'string', enum: ['weekly', 'monthly'] }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Dates blocked successfully',
    schema: {
      example: {
        blockedDates: ['2024-12-25', '2024-12-26'],
        count: 2,
        startDate: '2024-12-25',
        endDate: '2024-12-26'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async blockDates(@Param('vendorId') vendorId: string, @Body() body: any) {
    return await this.vendorsService.blockDates(vendorId, body);
  }

  @Get(':vendorId/reviews')
  @ApiOperation({ summary: 'Get vendor reviews' })
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Default: 1' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Default: 10, Max: 50' })
  @ApiQuery({ name: 'rating', required: false, type: Number, description: 'Filter by specific rating' })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['recent', 'highest', 'lowest'], description: 'Default: recent' })
  @ApiResponse({ 
    status: 200, 
    description: 'Reviews retrieved successfully',
    schema: {
      example: {
        reviews: [
          {
            reviewId: 'review1',
            author: {
              userId: 'user1',
              firstName: 'John',
              lastName: 'Doe',
              initial: 'JD'
            },
            rating: 5,
            comment: 'Absolutely amazing service! Highly recommend.',
            eventType: 'wedding',
            eventDate: '2023-12-25',
            isVerifiedBooking: true,
            helpful: 12,
            vendorResponse: {
              response: 'Thank you so much for the wonderful review!',
              respondedAt: '2023-01-02T00:00:00.000Z'
            },
            createdAt: '2023-01-01T00:00:00.000Z'
          }
        ],
        summary: {
          averageRating: 4.8,
          totalReviews: 42,
          breakdown: {
            5: 30,
            4: 10,
            3: 2,
            2: 0,
            1: 0
          }
        },
        pagination: {
          page: 1,
          limit: 10,
          total: 42,
          totalPages: 5
        },
        helpfulTotal: 120
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Vendor not found' })
  async getReviews(
    @Param('vendorId') vendorId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('rating') rating?: number,
    @Query('sortBy') sortBy?: string,
  ) {
    const options = {
      page: page ? Number(page) : 1,
      limit: limit ? Math.min(Number(limit), 50) : 10,
      rating: rating ? Number(rating) : null,
      sortBy: sortBy || 'recent'
    };
    return await this.vendorsService.getReviews(vendorId, options);
  }

  @Post(':vendorId/reviews')
  @ApiOperation({ summary: 'Submit review for vendor (post-event)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        rating: { type: 'number', minimum: 1, maximum: 5 },
        comment: { type: 'string', minLength: 50, maxLength: 1000 },
        eventId: { type: 'string' },
        wouldRecommend: { type: 'boolean' }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Review submitted successfully',
    schema: {
      example: {
        reviewId: 'review-new',
        vendorId: 'vendor1',
        author: {
          firstName: 'John',
          lastName: 'Doe'
        },
        rating: 5,
        comment: 'Fantastic service! Would definitely hire again.',
        eventType: 'wedding',
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Vendor or event not found' })
  @ApiResponse({ status: 409, description: 'Already reviewed' })
  async submitReview(@Param('vendorId') vendorId: string, @Body() body: any) {
    return await this.vendorsService.submitReview(vendorId, body);
  }

  @Put(':vendorId/reviews/:reviewId')
  @ApiOperation({ summary: 'Update own review' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiParam({ name: 'reviewId', description: 'Review ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        rating: { type: 'number', minimum: 1, maximum: 5 },
        comment: { type: 'string', minLength: 50, maxLength: 1000 }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Review updated successfully',
    schema: {
      example: {
        reviewId: 'review1',
        rating: 4,
        comment: 'Updated review comment...',
        updatedAt: '2023-01-02T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Review not found' })
  @ApiResponse({ status: 410, description: 'Edit window expired' })
  async updateReview(
    @Param('vendorId') vendorId: string,
    @Param('reviewId') reviewId: string,
    @Body() body: any,
  ) {
    return await this.vendorsService.updateReview(vendorId, reviewId, body);
  }

  @Delete(':vendorId/reviews/:reviewId')
  @ApiOperation({ summary: 'Delete own review' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiParam({ name: 'reviewId', description: 'Review ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Review deleted successfully',
    schema: {
      example: {
        message: 'Review deleted successfully',
        reviewId: 'review1'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Review not found' })
  async deleteReview(
    @Param('vendorId') vendorId: string,
    @Param('reviewId') reviewId: string,
  ) {
    return await this.vendorsService.deleteReview(vendorId, reviewId);
  }

  @Get(':vendorId/rating-summary')
  @ApiOperation({ summary: 'Get rating statistics summary' })
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Rating summary retrieved successfully',
    schema: {
      example: {
        vendorId: 'vendor1',
        averageRating: 4.8,
        totalReviews: 42,
        breakdown: {
          5: 30,
          4: 10,
          3: 2,
          2: 0,
          1: 0
        },
        percentRecommend: 95.2,
        recentTrend: 'improving'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Vendor not found' })
  async getRatingSummary(@Param('vendorId') vendorId: string) {
    return await this.vendorsService.getRatingSummary(vendorId);
  }
}