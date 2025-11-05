import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { Event } from '../database/entities/event.entity';

@Injectable()
export class RegistryService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
  ) {}

  async getRegistry(eventId: string): Promise<any> {
    // In a real application, this would fetch the event registry details
    // For now, return a placeholder response
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }

    return {
      registryId: 'registry-' + eventId,
      eventId,
      eventName: event.name,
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
          category: 'Kitchen',
          purchased: false,
          quantity: 1,
          reserved: false,
          reservedBy: null,
          reservedAt: null,
          purchasedBy: null,
          purchasedAt: null
        },
        {
          itemId: 'item2',
          name: 'Cuisinart Food Processor',
          description: '14-cup food processor with multiple blades',
          price: 249.99,
          currency: 'USD',
          imageUrl: 'https://example.com/food-processor.jpg',
          store: {
            name: 'Bed Bath & Beyond',
            url: 'https://bedbathandbeyond.com/food-processor'
          },
          category: 'Kitchen',
          purchased: true,
          quantity: 1,
          reserved: false,
          reservedBy: null,
          reservedAt: null,
          purchasedBy: {
            firstName: 'Alice',
            lastName: 'Johnson',
            email: 'alice@example.com'
          },
          purchasedAt: new Date(Date.now() - 86400000) // 1 day ago
        }
      ],
      stats: {
        totalItems: 25,
        purchasedItems: 8,
        reservedItems: 3,
        completionPercentage: 32
      },
      createdAt: new Date(Date.now() - 86400000), // 1 day ago
      updatedAt: new Date(Date.now() - 43200000) // 12 hours ago
    };
  }

  async createRegistry(eventId: string, data: any): Promise<any> {
    // In a real application, this would create a new registry
    // For now, return a placeholder response
    
    // Validate event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if registry already exists
    // In a real app, we'd query the database
    
    // Validate design if provided
    if (data.design) {
      if (data.design.colors) {
        const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
        if (data.design.colors.primary && !hexColorRegex.test(data.design.colors.primary)) {
          throw new Error('Primary color must be a valid hex color');
        }
        if (data.design.colors.secondary && !hexColorRegex.test(data.design.colors.secondary)) {
          throw new Error('Secondary color must be a valid hex color');
        }
      }
    }
    
    // Validate settings if provided
    if (data.settings) {
      if (data.settings.allowHoneymoonFund && !data.settings.honeymoonFundUrl) {
        throw new Error('Honeymoon fund URL is required when honeymoon fund is enabled');
      }
      if (data.settings.allowCharityDonations && (!data.settings.charityOptions || !Array.isArray(data.settings.charityOptions))) {
        throw new Error('Charity options are required when charity donations are enabled');
      }
    }

    return {
      registryId: 'registry-' + Date.now(),
      eventId,
      eventName: event.name,
      design: data.design || {
        theme: 'modern',
        colors: {
          primary: '#00008B',
          secondary: '#00CED1'
        },
        fontFamily: 'Montserrat'
      },
      settings: data.settings || {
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
      createdAt: new Date()
    };
  }

  async updateRegistry(eventId: string, data: any): Promise<any> {
    // In a real application, this would update a registry
    // For now, return a placeholder response
    
    // Validate event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Validate registry exists
    // In a real app, we'd query the database
    
    // Validate design if provided
    if (data.design) {
      if (data.design.colors) {
        const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
        if (data.design.colors.primary && !hexColorRegex.test(data.design.colors.primary)) {
          throw new Error('Primary color must be a valid hex color');
        }
        if (data.design.colors.secondary && !hexColorRegex.test(data.design.colors.secondary)) {
          throw new Error('Secondary color must be a valid hex color');
        }
      }
    }
    
    // Validate settings if provided
    if (data.settings) {
      if (data.settings.allowHoneymoonFund && !data.settings.honeymoonFundUrl) {
        throw new Error('Honeymoon fund URL is required when honeymoon fund is enabled');
      }
      if (data.settings.allowCharityDonations && (!data.settings.charityOptions || !Array.isArray(data.settings.charityOptions))) {
        throw new Error('Charity options are required when charity donations are enabled');
      }
    }

    return {
      registryId: 'registry-' + eventId,
      eventId,
      design: data.design || {
        theme: 'updated-theme',
        colors: {
          primary: '#FF0000',
          secondary: '#00FF00'
        },
        fontFamily: 'Arial'
      },
      settings: data.settings || {
        allowCashGifts: true,
        cashGiftInstructions: 'Updated cash gift instructions',
        allowHoneymoonFund: true,
        honeymoonFundUrl: 'https://updated-honeymoon.com',
        allowCharityDonations: false,
        messageToGuests: 'Updated message to guests'
      },
      updatedAt: new Date()
    };
  }

  async deleteRegistry(eventId: string): Promise<any> {
    // In a real application, this would delete a registry
    // For now, return a placeholder response
    
    // Validate event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Validate registry exists
    // In a real app, we'd query the database

    return {
      message: 'Event registry deleted successfully',
      registryId: 'registry-' + eventId
    };
  }

  async getItems(eventId: string, options: any): Promise<any> {
    // In a real application, this would fetch registry items
    // For now, return a placeholder response
    
    const { purchased, reserved, store, category, sortBy, sortOrder, page, limit } = options;
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if registry exists
    // In a real app, we'd query the database

    // Return placeholder items
    const allItems = [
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
      },
      {
        itemId: 'item2',
        name: 'Cuisinart Food Processor',
        description: '14-cup food processor with multiple blades',
        price: 249.99,
        currency: 'USD',
        imageUrl: 'https://example.com/food-processor.jpg',
        store: {
          name: 'Bed Bath & Beyond',
          url: 'https://bedbathandbeyond.com/food-processor'
        },
        category: 'Kitchen',
        purchased: true,
        quantity: 1,
        reserved: false,
        reservedBy: null,
        reservedAt: null,
        purchasedBy: {
          firstName: 'Alice',
          lastName: 'Johnson',
          email: 'alice@example.com'
        },
        purchasedAt: new Date(Date.now() - 86400000) // 1 day ago
      }
    ];

    // Apply filters
    let filteredItems = allItems;
    if (purchased !== null) {
      filteredItems = filteredItems.filter(item => item.purchased === Boolean(purchased));
    }
    if (reserved !== null) {
      filteredItems = filteredItems.filter(item => item.reserved === Boolean(reserved));
    }
    if (store) {
      filteredItems = filteredItems.filter(item => 
        item.store.name.toLowerCase().includes(store.toLowerCase()));
    }
    if (category) {
      filteredItems = filteredItems.filter(item => 
        item.category.toLowerCase().includes(category.toLowerCase()));
    }

    // Apply sorting
    filteredItems.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'price':
          comparison = a.price - b.price;
          break;
        case 'popularity':
        default:
          // In a real app, we'd sort by popularity metric
          comparison = a.name.localeCompare(b.name);
          break;
      }
      return sortOrder === 'desc' ? -comparison : comparison;
    });

    // Apply pagination
    const total = filteredItems.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedItems = filteredItems.slice(start, end);

    // Calculate stats
    const purchasedItems = allItems.filter(item => item.purchased).length;
    const reservedItems = allItems.filter(item => item.reserved).length;
    const completionPercentage = allItems.length > 0 ? 
      Math.round(((purchasedItems + reservedItems) / allItems.length) * 100) : 0;

    return {
      items: paginatedItems,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      stats: {
        totalItems: allItems.length,
        purchasedItems,
        reservedItems,
        completionPercentage
      }
    };
  }

  async addItem(eventId: string, data: any): Promise<any> {
    // In a real application, this would add an item to the registry
    // For now, return a placeholder response
    
    // Validate event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Validate registry exists
    // In a real app, we'd query the database
    
    // Validate required fields
    if (!data.name) {
      throw new Error('Item name is required');
    }
    if (data.name.length > 200) {
      throw new Error('Item name must be less than 200 characters');
    }
    if (!data.price || data.price < 0) {
      throw new Error('Item price is required and must be non-negative');
    }
    if (!data.store || !data.store.name) {
      throw new Error('Store name is required');
    }
    if (data.store.name.length > 100) {
      throw new Error('Store name must be less than 100 characters');
    }
    if (data.description && data.description.length > 500) {
      throw new Error('Item description must be less than 500 characters');
    }
    if (data.category && data.category.length > 50) {
      throw new Error('Item category must be less than 50 characters');
    }
    if (data.quantity && data.quantity < 1) {
      throw new Error('Item quantity must be at least 1');
    }
    if (data.imageUrl && typeof data.imageUrl !== 'string') {
      throw new Error('Image URL must be a valid URL string');
    }

    return {
      itemId: 'item-' + Date.now(),
      name: data.name,
      description: data.description || '',
      price: data.price,
      currency: data.currency || 'USD',
      imageUrl: data.imageUrl || null,
      store: {
        name: data.store.name,
        url: data.store.url || null
      },
      category: data.category || null,
      quantity: data.quantity || 1,
      purchased: false,
      reserved: false,
      reservedBy: null,
      reservedAt: null,
      purchasedBy: null,
      purchasedAt: null,
      createdAt: new Date()
    };
  }

  async updateItem(eventId: string, itemId: string, data: any): Promise<any> {
    // In a real application, this would update a registry item
    // For now, return a placeholder response
    
    // Validate event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Validate registry exists
    // In a real app, we'd query the database
    
    // Validate item exists
    // In a real app, we'd query the database
    
    // Validate data if provided
    if (data.name && data.name.length > 200) {
      throw new Error('Item name must be less than 200 characters');
    }
    if (data.description && data.description.length > 500) {
      throw new Error('Item description must be less than 500 characters');
    }
    if (data.price && data.price < 0) {
      throw new Error('Item price must be non-negative');
    }
    if (data.category && data.category.length > 50) {
      throw new Error('Item category must be less than 50 characters');
    }
    if (data.quantity && data.quantity < 1) {
      throw new Error('Item quantity must be at least 1');
    }

    return {
      itemId,
      name: data.name || 'Updated Item Name',
      description: data.description || 'Updated description',
      price: data.price || 299.99,
      currency: data.currency || 'USD',
      imageUrl: data.imageUrl || 'https://example.com/updated-item.jpg',
      store: data.store || {
        name: 'Updated Store Name',
        url: 'https://updated-store.com/item'
      },
      category: data.category || 'Updated Category',
      quantity: data.quantity || 2,
      purchased: false,
      reserved: false,
      updatedAt: new Date()
    };
  }

  async removeItem(eventId: string, itemId: string): Promise<any> {
    // In a real application, this would remove an item from the registry
    // For now, return a placeholder response
    
    // Validate event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Validate registry exists
    // In a real app, we'd query the database
    
    // Validate item exists
    // In a real app, we'd query the database

    return {
      message: 'Item removed from registry successfully',
      itemId
    };
  }

  async reserveItem(eventId: string, itemId: string, data: any): Promise<any> {
    // In a real application, this would reserve an item
    // For now, return a placeholder response
    
    // Validate required fields
    if (!data.firstName) {
      throw new Error('First name is required');
    }
    if (!data.lastName) {
      throw new Error('Last name is required');
    }
    if (!data.email || !data.email.includes('@')) {
      throw new Error('Valid email is required');
    }
    if (data.message && data.message.length > 500) {
      throw new Error('Message must be less than 500 characters');
    }
    if (data.quantity && data.quantity < 1) {
      throw new Error('Quantity must be at least 1');
    }

    return {
      itemId,
      reserved: true,
      reservedBy: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email
      },
      quantity: data.quantity || 1,
      reservedAt: new Date()
    };
  }

  async purchaseItem(eventId: string, itemId: string, data: any): Promise<any> {
    // In a real application, this would mark an item as purchased
    // For now, return a placeholder response
    
    // Validate required fields
    if (!data.firstName) {
      throw new Error('First name is required');
    }
    if (!data.lastName) {
      throw new Error('Last name is required');
    }
    if (!data.email || !data.email.includes('@')) {
      throw new Error('Valid email is required');
    }
    if (data.message && data.message.length > 500) {
      throw new Error('Message must be less than 500 characters');
    }

    return {
      itemId,
      purchased: true,
      purchasedBy: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email
      },
      purchasedAt: data.purchasedAt || new Date(),
      transactionId: data.transactionId || 'txn-' + Date.now()
    };
  }

  async submitCashGift(eventId: string, data: any): Promise<any> {
    // In a real application, this would submit a cash gift
    // For now, return a placeholder response
    
    // Validate required fields
    if (!data.firstName) {
      throw new Error('First name is required');
    }
    if (!data.lastName) {
      throw new Error('Last name is required');
    }
    if (!data.email || !data.email.includes('@')) {
      throw new Error('Valid email is required');
    }
    if (!data.amount || data.amount <= 0) {
      throw new Error('Amount must be positive');
    }
    if (data.giftType === 'charity' && !data.charityOption) {
      throw new Error('Charity option is required when gift type is charity');
    }
    if (data.message && data.message.length > 500) {
      throw new Error('Message must be less than 500 characters');
    }

    return {
      giftId: 'gift-' + Date.now(),
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      amount: data.amount,
      currency: data.currency || 'USD',
      giftType: data.giftType || 'cash',
      message: data.message || null,
      transactionId: 'txn-' + Date.now(),
      processed: true,
      submittedAt: new Date()
    };
  }

  async getGifts(eventId: string, options: any): Promise<any> {
    // In a real application, this would fetch cash gifts
    // For now, return a placeholder response
    
    const { giftType, page, limit } = options;
    
    // Check if event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if registry exists
    // In a real app, we'd query the database

    // Return placeholder gifts
    const allGifts = [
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
        submittedAt: new Date(Date.now() - 86400000) // 1 day ago
      }
    ];

    // Apply filters
    let filteredGifts = allGifts;
    if (giftType) {
      filteredGifts = filteredGifts.filter(gift => gift.giftType === giftType);
    }

    // Apply pagination
    const total = filteredGifts.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedGifts = filteredGifts.slice(start, end);

    // Calculate summary
    const totalAmount = filteredGifts.reduce((sum, gift) => sum + gift.amount, 0);
    const cashGifts = filteredGifts.filter(g => g.giftType === 'cash');
    const cashAmount = cashGifts.reduce((sum, g) => sum + g.amount, 0);
    const honeymoonGifts = filteredGifts.filter(g => g.giftType === 'honeymoon');
    const honeymoonAmount = honeymoonGifts.reduce((sum, g) => sum + g.amount, 0);
    const charityGifts = filteredGifts.filter(g => g.giftType === 'charity');
    const charityAmount = charityGifts.reduce((sum, g) => sum + g.amount, 0);

    return {
      gifts: paginatedGifts,
      summary: {
        totalGifts: allGifts.length,
        totalAmount,
        currency: 'USD',
        giftTypeBreakdown: {
          cash: {
            count: cashGifts.length,
            amount: cashAmount
          },
          honeymoon: {
            count: honeymoonGifts.length,
            amount: honeymoonAmount
          },
          charity: {
            count: charityGifts.length,
            amount: charityAmount
          }
        }
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async exportGifts(eventId: string, options: any): Promise<any> {
    // In a real application, this would export gifts as CSV/XLSX
    // For now, return a placeholder response
    
    const { format, giftType } = options;
    
    // Validate event exists
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Validate registry exists
    // In a real app, we'd query the database
    
    // Validate format
    if (format && !['csv', 'xlsx'].includes(format)) {
      throw new Error('Format must be either "csv" or "xlsx"');
    }

    return {
      message: `Gifts exported successfully as ${format || 'csv'}`,
      eventId,
      format: format || 'csv',
      filename: `event-gifts-${eventId}.${format || 'csv'}`
    };
  }
}