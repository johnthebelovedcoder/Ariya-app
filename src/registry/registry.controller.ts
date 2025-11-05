import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { RegistryService } from './registry.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Registry')
@Controller('api/v1/registry')
export class RegistryController {
  constructor(private readonly registryService: RegistryService) {}

  @Get(':eventId')
  @ApiOperation({ summary: 'Get event registry details' })
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Event registry retrieved successfully',
    schema: {
      example: {
        registryId: 'registry1',
        eventId: 'event1',
        eventName: 'John & Jane\'s Wedding',
        couple: {
          person1: {
            firstName: 'John',
            lastName: 'Doe'
          },
          person2: {
            firstName: 'Jane',
            lastName: 'Smith'
          }
        },
        design: {
          theme: 'elegant',
          colors: {
            primary: '#8B0000',
            secondary: '#FFD700'
          },
          fontFamily: 'Playfair Display'
        },
        settings: {
          allowCashGifts: true,
          cashGiftInstructions: 'Please send cash gifts to our honeymoon fund',
          allowHoneymoonFund: true,
          honeymoonFundUrl: 'https://honeymoonfund.com/johnandjane',
          allowCharityDonations: true,
          charityOptions: [
            {
              name: 'Children\'s Hospital',
              description: 'Donate to children\'s medical care',
              url: 'https://childrenshospital.org/donate'
            }
          ],
          messageToGuests: 'Your presence is our present, but if you wish to contribute...'
        },
        items: [
          {
            itemId: 'item1',
            name: 'KitchenAid Stand Mixer',
            description: 'Professional 5-quart stand mixer',
            price: 399.99,
            currency: 'USD',
            imageUrl: 'https://example.com/mixer.jpg',
            store: {
              name: 'Williams Sonoma',
              url: 'https://williams-sonoma.com/mixer'
            },
            purchased: false,
            quantity: 1,
            reserved: false,
            reservedBy: null,
            reservedAt: null,
            purchasedBy: null,
            purchasedAt: null
          }
        ],
        stats: {
          totalItems: 25,
          purchasedItems: 8,
          reservedItems: 3,
          completionPercentage: 32
        },
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Registry not found' })
  async getRegistry(@Param('eventId') eventId: string) {
    return await this.registryService.getRegistry(eventId);
  }

  @Post(':eventId')
  @ApiOperation({ summary: 'Create event registry' })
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
            theme: { type: 'string', description: 'Registry theme' },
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
        settings: {
          type: 'object',
          properties: {
            allowCashGifts: { type: 'boolean' },
            cashGiftInstructions: { type: 'string' },
            allowHoneymoonFund: { type: 'boolean' },
            honeymoonFundUrl: { type: 'string', format: 'uri' },
            allowCharityDonations: { type: 'boolean' },
            charityOptions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  description: { type: 'string' },
                  url: { type: 'string', format: 'uri' }
                }
              }
            },
            messageToGuests: { type: 'string' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Event registry created successfully',
    schema: {
      example: {
        registryId: 'registry-new',
        eventId: 'event1',
        eventName: 'John & Jane\'s Wedding',
        design: {
          theme: 'modern',
          colors: {
            primary: '#00008B',
            secondary: '#00CED1'
          },
          fontFamily: 'Montserrat'
        },
        settings: {
          allowCashGifts: true,
          cashGiftInstructions: 'Please send cash gifts to our honeymoon fund',
          allowHoneymoonFund: true,
          honeymoonFundUrl: 'https://honeymoonfund.com/johnandjane',
          allowCharityDonations: true,
          charityOptions: [
            {
              name: 'Children\'s Hospital',
              description: 'Donate to children\'s medical care',
              url: 'https://childrenshospital.org/donate'
            }
          ],
          messageToGuests: 'Your presence is our present, but if you wish to contribute...'
        },
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 409, description: 'Registry already exists' })
  async createRegistry(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.registryService.createRegistry(eventId, body);
  }

  @Put(':eventId')
  @ApiOperation({ summary: 'Update event registry' })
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
        settings: {
          type: 'object',
          properties: {
            allowCashGifts: { type: 'boolean' },
            cashGiftInstructions: { type: 'string' },
            allowHoneymoonFund: { type: 'boolean' },
            honeymoonFundUrl: { type: 'string', format: 'uri' },
            allowCharityDonations: { type: 'boolean' },
            charityOptions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  description: { type: 'string' },
                  url: { type: 'string', format: 'uri' }
                }
              }
            },
            messageToGuests: { type: 'string' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Event registry updated successfully',
    schema: {
      example: {
        registryId: 'registry1',
        eventId: 'event1',
        design: {
          theme: 'updated-theme',
          colors: {
            primary: '#FF0000',
            secondary: '#00FF00'
          },
          fontFamily: 'Arial'
        },
        settings: {
          allowCashGifts: true,
          cashGiftInstructions: 'Updated cash gift instructions',
          allowHoneymoonFund: true,
          honeymoonFundUrl: 'https://updated-honeymoon.com',
          allowCharityDonations: false,
          messageToGuests: 'Updated message to guests'
        },
        updatedAt: '2023-01-02T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Registry not found' })
  async updateRegistry(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.registryService.updateRegistry(eventId, body);
  }

  @Delete(':eventId')
  @ApiOperation({ summary: 'Delete event registry' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Event registry deleted successfully',
    schema: {
      example: {
        message: 'Event registry deleted successfully',
        registryId: 'registry1'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Registry not found' })
  async deleteRegistry(@Param('eventId') eventId: string) {
    return await this.registryService.deleteRegistry(eventId);
  }

  @Get(':eventId/items')
  @ApiOperation({ summary: 'Get registry items' })
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiQuery({ name: 'purchased', required: false, type: Boolean, description: 'Filter by purchase status' })
  @ApiQuery({ name: 'reserved', required: false, type: Boolean, description: 'Filter by reservation status' })
  @ApiQuery({ name: 'store', required: false, type: String, description: 'Filter by store name' })
  @ApiQuery({ name: 'category', required: false, type: String, description: 'Filter by category' })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['name', 'price', 'popularity'], description: 'Default: popularity' })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'], description: 'Default: asc' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Default: 1' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Default: 20, Max: 50' })
  @ApiResponse({ 
    status: 200, 
    description: 'Registry items retrieved successfully',
    schema: {
      example: {
        items: [
          {
            itemId: 'item1',
            name: 'KitchenAid Stand Mixer',
            description: 'Professional 5-quart stand mixer',
            price: 399.99,
            currency: 'USD',
            imageUrl: 'https://example.com/mixer.jpg',
            store: {
              name: 'Williams Sonoma',
              url: 'https://williams-sonoma.com/mixer'
            },
            category: 'Kitchen',
            purchased: false,
            quantity: 1,
            reserved: false,
            reservedBy: null,
            reservedAt: null,
            purchasedBy: null,
            purchasedAt: null
          }
        ],
        pagination: {
          page: 1,
          limit: 20,
          total: 25,
          totalPages: 2
        },
        stats: {
          totalItems: 25,
          purchasedItems: 8,
          reservedItems: 3,
          completionPercentage: 32
        }
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Registry not found' })
  async getItems(
    @Param('eventId') eventId: string,
    @Query('purchased') purchased?: boolean,
    @Query('reserved') reserved?: boolean,
    @Query('store') store?: string,
    @Query('category') category?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const options = {
      purchased: purchased === true || purchased === false ? purchased : null,
      reserved: reserved === true || reserved === false ? reserved : null,
      store: store || null,
      category: category || null,
      sortBy: sortBy || 'popularity',
      sortOrder: sortOrder || 'asc',
      page: page ? Number(page) : 1,
      limit: limit ? Math.min(Number(limit), 50) : 20
    };
    return await this.registryService.getItems(eventId, options);
  }

  @Post(':eventId/items')
  @ApiOperation({ summary: 'Add item to registry' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', maxLength: 200, description: 'Required' },
        description: { type: 'string', maxLength: 500, description: 'Optional' },
        price: { type: 'number', minimum: 0, description: 'Required' },
        currency: { type: 'string', description: 'Default: USD' },
        imageUrl: { type: 'string', format: 'uri', description: 'Optional' },
        store: {
          type: 'object',
          properties: {
            name: { type: 'string', maxLength: 100, description: 'Required' },
            url: { type: 'string', format: 'uri', description: 'Optional' }
          }
        },
        category: { type: 'string', maxLength: 50, description: 'Optional' },
        quantity: { type: 'number', minimum: 1, description: 'Default: 1' }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Item added to registry successfully',
    schema: {
      example: {
        itemId: 'item-new',
        name: 'New Kitchen Item',
        description: 'Description of the new item',
        price: 199.99,
        currency: 'USD',
        imageUrl: 'https://example.com/new-item.jpg',
        store: {
          name: 'Store Name',
          url: 'https://store.com/item'
        },
        category: 'Kitchen',
        quantity: 1,
        purchased: false,
        reserved: false,
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Registry not found' })
  @ApiResponse({ status: 409, description: 'Item already exists' })
  async addItem(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.registryService.addItem(eventId, body);
  }

  @Put(':eventId/items/:itemId')
  @ApiOperation({ summary: 'Update registry item' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiParam({ name: 'itemId', description: 'Item ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', maxLength: 200 },
        description: { type: 'string', maxLength: 500 },
        price: { type: 'number', minimum: 0 },
        currency: { type: 'string' },
        imageUrl: { type: 'string', format: 'uri' },
        store: {
          type: 'object',
          properties: {
            name: { type: 'string', maxLength: 100 },
            url: { type: 'string', format: 'uri' }
          }
        },
        category: { type: 'string', maxLength: 50 },
        quantity: { type: 'number', minimum: 1 }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Registry item updated successfully',
    schema: {
      example: {
        itemId: 'item1',
        name: 'Updated Item Name',
        description: 'Updated description',
        price: 299.99,
        currency: 'USD',
        imageUrl: 'https://example.com/updated-item.jpg',
        store: {
          name: 'Updated Store Name',
          url: 'https://updated-store.com/item'
        },
        category: 'Updated Category',
        quantity: 2,
        purchased: false,
        reserved: false,
        updatedAt: '2023-01-02T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Item not found' })
  async updateItem(
    @Param('eventId') eventId: string,
    @Param('itemId') itemId: string,
    @Body() body: any,
  ) {
    return await this.registryService.updateItem(eventId, itemId, body);
  }

  @Delete(':eventId/items/:itemId')
  @ApiOperation({ summary: 'Remove item from registry' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiParam({ name: 'itemId', description: 'Item ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Item removed from registry successfully',
    schema: {
      example: {
        message: 'Item removed from registry successfully',
        itemId: 'item1'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Item not found' })
  async removeItem(
    @Param('eventId') eventId: string,
    @Param('itemId') itemId: string,
  ) {
    return await this.registryService.removeItem(eventId, itemId);
  }

  @Post(':eventId/items/:itemId/reserve')
  @ApiOperation({ summary: 'Reserve registry item (guest action)' })
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiParam({ name: 'itemId', description: 'Item ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        firstName: { type: 'string', maxLength: 50, description: 'Required' },
        lastName: { type: 'string', maxLength: 50, description: 'Required' },
        email: { type: 'string', format: 'email', description: 'Required' },
        phone: { type: 'string', description: 'Optional' },
        message: { type: 'string', maxLength: 500, description: 'Optional' },
        quantity: { type: 'number', minimum: 1, description: 'Default: 1' }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Item reserved successfully',
    schema: {
      example: {
        itemId: 'item1',
        reserved: true,
        reservedBy: {
          firstName: 'Alice',
          lastName: 'Johnson',
          email: 'alice@example.com'
        },
        quantity: 1,
        reservedAt: '2023-01-01T10:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 404, description: 'Item not found' })
  @ApiResponse({ status: 409, description: 'Item already reserved/purchased' })
  async reserveItem(
    @Param('eventId') eventId: string,
    @Param('itemId') itemId: string,
    @Body() body: any,
  ) {
    return await this.registryService.reserveItem(eventId, itemId, body);
  }

  @Post(':eventId/items/:itemId/purchase')
  @ApiOperation({ summary: 'Mark registry item as purchased (guest action)' })
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiParam({ name: 'itemId', description: 'Item ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Item marked as purchased successfully',
    schema: {
      example: {
        itemId: 'item1',
        purchased: true,
        purchasedBy: {
          firstName: 'Alice',
          lastName: 'Johnson',
          email: 'alice@example.com'
        },
        purchasedAt: '2023-01-01T12:00:00.000Z',
        transactionId: 'txn123'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 404, description: 'Item not found' })
  @ApiResponse({ status: 409, description: 'Item already purchased' })
  async purchaseItem(
    @Param('eventId') eventId: string,
    @Param('itemId') itemId: string,
    @Body() body: any,
  ) {
    return await this.registryService.purchaseItem(eventId, itemId, body);
  }

  @Post(':eventId/cash-gift')
  @ApiOperation({ summary: 'Submit cash gift (guest action)' })
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        firstName: { type: 'string', maxLength: 50, description: 'Required' },
        lastName: { type: 'string', maxLength: 50, description: 'Required' },
        email: { type: 'string', format: 'email', description: 'Required' },
        phone: { type: 'string', description: 'Optional' },
        amount: { type: 'number', minimum: 0.01, description: 'Required' },
        currency: { type: 'string', description: 'Default: USD' },
        message: { type: 'string', maxLength: 500, description: 'Optional' },
        giftType: { type: 'string', enum: ['cash', 'honeymoon', 'charity'], description: 'Default: cash' },
        charityOption: { type: 'string', description: 'Required if giftType is charity' }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Cash gift submitted successfully',
    schema: {
      example: {
        giftId: 'gift-new',
        firstName: 'Alice',
        lastName: 'Johnson',
        email: 'alice@example.com',
        amount: 100.00,
        currency: 'USD',
        giftType: 'cash',
        message: 'Congratulations on your wedding!',
        submittedAt: '2023-01-01T13:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 404, description: 'Registry not found' })
  async submitCashGift(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.registryService.submitCashGift(eventId, body);
  }

  @Get(':eventId/gifts')
  @ApiOperation({ summary: 'Get cash gifts (event owner only)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiQuery({ name: 'giftType', required: false, enum: ['cash', 'honeymoon', 'charity'], description: 'Filter by gift type' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Default: 1' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Default: 20, Max: 50' })
  @ApiResponse({ 
    status: 200, 
    description: 'Cash gifts retrieved successfully',
    schema: {
      example: {
        gifts: [
          {
            giftId: 'gift1',
            firstName: 'Alice',
            lastName: 'Johnson',
            email: 'alice@example.com',
            amount: 100.00,
            currency: 'USD',
            giftType: 'cash',
            message: 'Congratulations on your wedding!',
            transactionId: 'txn123',
            processed: true,
            submittedAt: '2023-01-01T13:00:00.000Z'
          }
        ],
        summary: {
          totalGifts: 25,
          totalAmount: 2500.00,
          currency: 'USD',
          giftTypeBreakdown: {
            cash: {
              count: 15,
              amount: 1500.00
            },
            honeymoon: {
              count: 8,
              amount: 800.00
            },
            charity: {
              count: 2,
              amount: 200.00
            }
          }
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
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Registry not found' })
  async getGifts(
    @Param('eventId') eventId: string,
    @Query('giftType') giftType?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const options = {
      giftType: giftType || null,
      page: page ? Number(page) : 1,
      limit: limit ? Math.min(Number(limit), 50) : 20
    };
    return await this.registryService.getGifts(eventId, options);
  }

  @Get(':eventId/gifts/export')
  @ApiOperation({ summary: 'Export gifts as CSV (event owner only)' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'xlsx'], description: 'Default: csv' })
  @ApiQuery({ name: 'giftType', required: false, enum: ['cash', 'honeymoon', 'charity'], description: 'Filter by gift type' })
  @ApiResponse({ 
    status: 200, 
    description: 'Gifts exported successfully',
    headers: {
      'Content-Type': { description: 'text/csv or application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
      'Content-Disposition': { description: 'attachment; filename="event-gifts-{eventId}.csv"' }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Registry not found' })
  async exportGifts(
    @Param('eventId') eventId: string,
    @Query('format') format?: string,
    @Query('giftType') giftType?: string,
  ) {
    const options = {
      format: format || 'csv',
      giftType: giftType || null
    };
    return await this.registryService.exportGifts(eventId, options);
  }
}