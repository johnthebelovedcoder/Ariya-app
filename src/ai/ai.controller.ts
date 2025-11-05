import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('AI Planning Assistant')
@Controller('api/v1/ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('event-ideas')
  @ApiOperation({ summary: 'Generate event ideas based on preferences' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        eventType: { 
          type: 'string', 
          enum: ['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'],
          description: 'Required' 
        },
        preferences: {
          type: 'object',
          properties: {
            style: { type: 'string', enum: ['formal', 'casual', 'rustic', 'elegant', 'modern', 'vintage'], description: 'Preferred style/theme' },
            budget: { type: 'number', minimum: 0, description: 'Budget in USD (optional)' },
            guestCount: { type: 'number', minimum: 1, description: 'Number of guests (optional)' },
            location: { type: 'string', description: 'Preferred location (city, state) (optional)' },
            season: { type: 'string', enum: ['spring', 'summer', 'fall', 'winter'], description: 'Preferred season (optional)' },
            duration: { type: 'string', description: 'Duration of event (optional)' },
            specialRequirements: { type: 'string', description: 'Any special requirements (optional)' }
          }
        },
        additionalInfo: { type: 'string', maxLength: 1000, description: 'Additional information (optional)' }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Event ideas generated successfully',
    schema: {
      example: {
        ideas: [
          {
            ideaId: 'idea1',
            title: 'Enchanted Garden Wedding',
            description: 'A magical outdoor wedding surrounded by blooming flowers and fairy lights...',
            theme: 'garden',
            style: 'elegant',
            suggestedActivities: [
              'Ceremony under a floral arch',
              'Cocktail hour in the garden',
              'Reception with string lights and lanterns'
            ],
            suggestedDecor: [
              'Floral centerpieces with seasonal blooms',
              'String lights and paper lanterns',
              'Vintage wooden signage'
            ],
            suggestedVendors: [
              'Florist',
              'Caterer',
              'Photographer'
            ],
            estimatedBudget: 15000,
            confidenceScore: 0.92
          }
        ],
        recommendations: [
          'Consider booking vendors 6-12 months in advance',
          'Book the venue early, especially for popular seasons',
          'Have a backup plan for outdoor events'
        ],
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async generateEventIdeas(@Body() body: any) {
    return await this.aiService.generateEventIdeas(body);
  }

  @Post('budget-estimate')
  @ApiOperation({ summary: 'Generate budget estimate for event type' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        eventType: { 
          type: 'string', 
          enum: ['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'],
          description: 'Required' 
        },
        guestCount: { type: 'number', minimum: 1, description: 'Required' },
        location: { type: 'string', description: 'City, State (Required)' },
        budget: { type: 'number', minimum: 0, description: 'Overall budget (Optional)' },
        preferences: {
          type: 'object',
          properties: {
            style: { type: 'string', enum: ['budget', 'mid-range', 'luxury'], description: 'Budget preference' },
            priorities: { 
              type: 'array', 
              items: { type: 'string' },
              description: 'What aspects are most important (e.g., ["venue", "catering", "photography"])' 
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Budget estimate generated successfully',
    schema: {
      example: {
        estimateId: 'estimate1',
        eventType: 'wedding',
        guestCount: 100,
        location: 'New York, NY',
        overallBudget: 25000,
        categories: [
          {
            category: 'Venue',
            percentage: 40,
            amount: 10000,
            description: 'Includes ceremony and reception space',
            priority: 'high',
            vendorsNeeded: 1,
            notes: 'Book 12+ months in advance'
          },
          {
            category: 'Catering',
            percentage: 30,
            amount: 7500,
            description: 'Includes food and beverages for 100 guests',
            priority: 'high',
            vendorsNeeded: 1,
            notes: 'Consider seasonal menu options'
          },
          {
            category: 'Photography',
            percentage: 10,
            amount: 2500,
            description: 'Professional wedding photography',
            priority: 'medium',
            vendorsNeeded: 1,
            notes: 'Book early as top photographers fill up quickly'
          }
        ],
        recommendations: [
          'Allocate 10-15% of budget for unexpected expenses',
          'Prioritize venue and catering as they significantly impact guest experience',
          'Consider DIY decorations to save costs'
        ],
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async estimateBudget(@Body() body: any) {
    return await this.aiService.estimateBudget(body);
  }

  @Post('vendor-recommendations')
  @ApiOperation({ summary: 'Get vendor recommendations for event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        eventType: { 
          type: 'string', 
          enum: ['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'],
          description: 'Required' 
        },
        location: { type: 'string', description: 'City, State (Required)' },
        budget: { type: 'number', minimum: 0, description: 'Overall budget (Optional)' },
        guestCount: { type: 'number', minimum: 1, description: 'Number of guests (Optional)' },
        categories: { 
          type: 'array', 
          items: { type: 'string' },
          description: 'Specific vendor categories needed (Optional)' 
        },
        preferences: {
          type: 'object',
          properties: {
            style: { type: 'string', description: 'Preferred style/theme' },
            budgetPreference: { type: 'string', enum: ['budget', 'mid-range', 'luxury'], description: 'Budget preference' },
            exclusivity: { type: 'boolean', description: 'Whether exclusive vendors are preferred' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Vendor recommendations generated successfully',
    schema: {
      example: {
        recommendationsId: 'rec1',
        eventId: 'event1',
        eventType: 'wedding',
        location: 'New York, NY',
        categories: [
          {
            category: 'Venue',
            recommendations: [
              {
                vendorId: 'vendor1',
                businessName: 'Grand Ballroom',
                category: 'Venue',
                description: 'Elegant ballroom with chandeliers',
                location: 'Manhattan, NY',
                priceRange: {
                  min: 5000,
                  max: 15000,
                  currency: 'USD'
                },
                rating: 4.8,
                reviewCount: 120,
                thumbnailImage: 'https://example.com/venue1.jpg',
                confidenceScore: 0.95,
                reasons: [
                  'Matches your luxury preference',
                  'Highly rated by previous clients',
                  'Located in your preferred area'
                ],
                availability: 'Limited - Book early'
              }
            ]
          },
          {
            category: 'Catering',
            recommendations: [
              {
                vendorId: 'vendor2',
                businessName: 'Gourmet Catering Co.',
                category: 'Catering',
                description: 'Fine dining caterers specializing in fusion cuisine',
                location: 'Brooklyn, NY',
                priceRange: {
                  min: 150,
                  max: 300,
                  currency: 'USD per person'
                },
                rating: 4.7,
                reviewCount: 85,
                thumbnailImage: 'https://example.com/caterer1.jpg',
                confidenceScore: 0.89,
                reasons: [
                  'Perfect fit for your guest count',
                  'Excellent reviews for wedding catering',
                  'Offers customizable menu options'
                ],
                availability: 'Available for your date'
              }
            ]
          }
        ],
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getVendorRecommendations(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.aiService.getVendorRecommendations(eventId, body);
  }

  @Post('budget-breakdown')
  @ApiOperation({ summary: 'Break down event budget into categories' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        eventType: { 
          type: 'string', 
          enum: ['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'],
          description: 'Required' 
        },
        totalBudget: { type: 'number', minimum: 0, description: 'Required' },
        guestCount: { type: 'number', minimum: 1, description: 'Number of guests (Optional)' },
        location: { type: 'string', description: 'City, State (Optional)' },
        priorities: { 
          type: 'array', 
          items: { type: 'string' },
          description: 'What aspects are most important (Optional)' 
        },
        preferences: {
          type: 'object',
          properties: {
            style: { type: 'string', description: 'Preferred style/theme (Optional)' },
            season: { type: 'string', description: 'Season of event (Optional)' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Budget breakdown generated successfully',
    schema: {
      example: {
        breakdownId: 'breakdown1',
        eventId: 'event1',
        eventType: 'wedding',
        totalBudget: 25000,
        guestCount: 100,
        categories: [
          {
            categoryId: 'cat1',
            name: 'Venue',
            description: 'Ceremony and reception space',
            percentage: 40,
            amount: 10000,
            priority: 'high',
            suggestedVendors: 1,
            items: [
              {
                itemName: 'Venue rental',
                description: 'Ballroom rental for ceremony and reception',
                estimatedCost: 8000,
                priority: 'high',
                notes: 'Includes setup and basic decorations'
              },
              {
                itemName: 'Catering deposit',
                description: 'Initial deposit for catering services',
                estimatedCost: 2000,
                priority: 'high',
                notes: 'Typically 25-50% of total catering cost'
              }
            ]
          },
          {
            categoryId: 'cat2',
            name: 'Catering',
            description: 'Food and beverages for guests',
            percentage: 30,
            amount: 7500,
            priority: 'high',
            suggestedVendors: 1,
            items: [
              {
                itemName: 'Main course',
                description: 'Three-course meal for 100 guests',
                estimatedCost: 6000,
                priority: 'high',
                notes: 'Includes vegetarian and special diet options'
              },
              {
                itemName: 'Beverages',
                description: 'Open bar and non-alcoholic drinks',
                estimatedCost: 1500,
                priority: 'medium',
                notes: 'Includes wine, beer, and signature cocktails'
              }
            ]
          }
        ],
        recommendations: [
          'Consider all-inclusive venue packages to potentially save costs',
          'Negotiate beverage pricing - some venues offer better rates for their own bar service',
          'Set aside 10% of total budget for contingencies'
        ],
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async breakDownBudget(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.aiService.breakDownBudget(eventId, body);
  }

  @Post('optimize-budget')
  @ApiOperation({ summary: 'Optimize event budget for cost savings' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        currentBudget: { 
          type: 'object',
          properties: {
            total: { type: 'number', minimum: 0, description: 'Required' },
            categories: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string', description: 'Category name' },
                  amount: { type: 'number', minimum: 0, description: 'Amount allocated' },
                  priority: { type: 'string', enum: ['low', 'medium', 'high'], description: 'Priority level' }
                }
              }
            }
          }
        },
        eventType: { 
          type: 'string', 
          enum: ['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'],
          description: 'Required' 
        },
        guestCount: { type: 'number', minimum: 1, description: 'Number of guests (Optional)' },
        location: { type: 'string', description: 'City, State (Optional)' },
        targetSavings: { type: 'number', minimum: 0, description: 'Target amount to save (Optional)' },
        prioritiesToMaintain: { 
          type: 'array', 
          items: { type: 'string' },
          description: 'Categories that should not be reduced (Optional)' 
        }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Budget optimization suggestions generated successfully',
    schema: {
      example: {
        optimizationId: 'opt1',
        eventId: 'event1',
        currentTotal: 25000,
        optimizedTotal: 22500,
        savings: 2500,
        savingsPercentage: 10,
        optimizations: [
          {
            categoryId: 'cat1',
            categoryName: 'Decorations',
            currentAmount: 2500,
            optimizedAmount: 1500,
            savings: 1000,
            suggestions: [
              'DIY centerpieces using seasonal flowers',
              'Rent decorative items instead of buying',
              'Use string lights instead of elaborate lighting'
            ],
            riskLevel: 'low'
          },
          {
            categoryId: 'cat2',
            categoryName: 'Entertainment',
            currentAmount: 3000,
            optimizedAmount: 2500,
            savings: 500,
            suggestions: [
              'Hire a DJ instead of a live band',
              'Create a playlist and rent sound equipment',
              'Ask musically talented friends to perform'
            ],
            riskLevel: 'medium'
          }
        ],
        recommendationsToMaintain: [
          'Keep venue and catering as high priority - these significantly impact guest experience',
          'Consider weekend vs. weekday events for potential venue discounts',
          'Book vendors during off-season for better rates'
        ],
        warnings: [
          'Reducing entertainment budget may impact guest experience',
          'Ensure backup plans for DIY decorations'
        ],
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async optimizeBudget(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.aiService.optimizeBudget(eventId, body);
  }

  @Post('event-ideas/advanced')
  @ApiOperation({ summary: 'Generate advanced event ideas with detailed planning' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        eventType: { 
          type: 'string', 
          enum: ['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'],
          description: 'Required' 
        },
        preferences: {
          type: 'object',
          properties: {
            style: { type: 'string', description: 'Preferred style/theme' },
            budget: { type: 'number', minimum: 0, description: 'Budget in USD (optional)' },
            guestCount: { type: 'number', minimum: 1, description: 'Number of guests (optional)' },
            location: { type: 'string', description: 'Preferred location (city, state) (optional)' },
            season: { type: 'string', description: 'Preferred season (optional)' },
            duration: { type: 'string', description: 'Duration of event (optional)' },
            specialRequirements: { type: 'string', description: 'Any special requirements (optional)' }
          }
        },
        additionalInfo: { type: 'string', maxLength: 2000, description: 'Detailed information about vision, preferences, etc. (optional)' }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Advanced event ideas generated successfully',
    schema: {
      example: {
        ideas: [
          {
            ideaId: 'idea1',
            title: 'Enchanted Garden Wedding',
            description: 'A magical outdoor wedding surrounded by blooming flowers and fairy lights...',
            theme: 'garden',
            style: 'elegant',
            timeline: [
              {
                phase: 'Planning Phase (Months 1-6)',
                duration: '6 months',
                activities: [
                  'Book venue and key vendors',
                  'Finalize guest list',
                  'Send save-the-date cards',
                  'Plan decor and theme elements'
                ],
                budgetAllocation: 60
              },
              {
                phase: 'Preparation Phase (Months 7-11)',
                duration: '5 months',
                activities: [
                  'Finalize all vendor contracts',
                  'Plan ceremony and reception details',
                  'Order invitations and wedding favors',
                  'Schedule final fittings and appointments'
                ],
                budgetAllocation: 35
              },
              {
                phase: 'Final Weeks (Month 12)',
                duration: '1 month',
                activities: [
                  'Final walkthrough with vendors',
                  'Confirm all details with guests',
                  'Prepare emergency kit',
                  'Relax and enjoy the celebration!'
                ],
                budgetAllocation: 5
              }
            ],
            detailedPlanning: {
              ceremony: {
                description: 'Outdoor ceremony under a floral arch',
                keyElements: [
                  'Floral arch with seasonal blooms',
                  'Aisle runner with rose petals',
                  'Chairs arranged in curved rows',
                  'String quartet for music'
                ],
                vendorsNeeded: ['Florist', 'Musician', 'Officiant'],
                estimatedCost: 3000
              },
              reception: {
                description: 'Indoor reception with garden theme',
                keyElements: [
                  'Round tables with floral centerpieces',
                  'String lights and paper lanterns',
                  'Dance floor with lighting',
                  'Dessert table with themed treats'
                ],
                vendorsNeeded: ['Caterer', 'Decorator', 'DJ'],
                estimatedCost: 8000
              }
            },
            suggestedActivities: [
              'Welcome dinner the night before',
              'Ceremony followed by cocktail hour',
              'Reception with dinner and dancing',
              'Late-night snack station'
            ],
            suggestedDecor: [
              'Floral centerpieces with seasonal blooms',
              'String lights and paper lanterns',
              'Vintage wooden signage',
              'Personalized escort cards'
            ],
            suggestedVendors: [
              {
                category: 'Venue',
                description: 'Garden or outdoor venue with indoor backup',
                notes: 'Book 12+ months in advance'
              },
              {
                category: 'Florist',
                description: 'Seasonal flowers and greenery',
                notes: 'Consider peonies for spring, sunflowers for summer'
              },
              {
                category: 'Caterer',
                description: 'Farm-to-table cuisine with garden-inspired menu',
                notes: 'Include vegetarian and gluten-free options'
              }
            ],
            estimatedBudget: 15000,
            confidenceScore: 0.92
          }
        ],
        recommendations: [
          'Consider seasonal flowers to reduce costs while maintaining beauty',
          'Book the venue early, especially for popular seasons',
          'Have a backup plan for outdoor events',
          'Create a mood board to communicate your vision to vendors',
          'Set up regular check-ins with your event coordinator'
        ],
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async generateEventIdeasAdvanced(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.aiService.generateEventIdeasAdvanced(eventId, body);
  }

  @Post('cost-optimization')
  @ApiOperation({ summary: 'Get detailed cost optimization advice' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        currentBudget: { 
          type: 'object',
          properties: {
            total: { type: 'number', minimum: 0, description: 'Required' },
            categories: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string', description: 'Category name' },
                  amount: { type: 'number', minimum: 0, description: 'Amount allocated' },
                  priority: { type: 'string', enum: ['low', 'medium', 'high'], description: 'Priority level' }
                }
              }
            }
          }
        },
        eventType: { 
          type: 'string', 
          enum: ['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'],
          description: 'Required' 
        },
        guestCount: { type: 'number', minimum: 1, description: 'Number of guests (Optional)' },
        location: { type: 'string', description: 'City, State (Optional)' },
        targetSavings: { type: 'number', minimum: 0, description: 'Target amount to save (Optional)' },
        prioritiesToMaintain: { 
          type: 'array', 
          items: { type: 'string' },
          description: 'Categories that should not be reduced (Optional)' 
        },
        additionalConstraints: { 
          type: 'array', 
          items: { type: 'string' },
          description: 'Any additional constraints or preferences (Optional)' 
        }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Detailed cost optimization advice generated successfully',
    schema: {
      example: {
        optimizationId: 'opt1',
        eventId: 'event1',
        currentTotal: 25000,
        optimizedTotal: 22500,
        savings: 2500,
        savingsPercentage: 10,
        detailedOptimizations: [
          {
            categoryId: 'cat1',
            categoryName: 'Venue',
            currentAmount: 10000,
            optimizedAmount: 9000,
            savings: 1000,
            detailedSuggestions: [
              {
                suggestion: 'Negotiate off-peak date',
                description: 'Move event from Saturday to Friday or Sunday',
                potentialSavings: 500,
                difficulty: 'medium',
                impact: 'high',
                steps: [
                  'Check venue availability for alternative dates',
                  'Discuss rate reduction with venue coordinator',
                  'Calculate potential savings in other areas due to date change'
                ]
              },
              {
                suggestion: 'Reduce guest count',
                description: 'Reduce guest list from 100 to 80 guests',
                potentialSavings: 2000,
                difficulty: 'high',
                impact: 'high',
                steps: [
                  'Review preliminary guest list',
                  'Identify guests who can be combined or removed',
                  'Send regrets to selected guests with sincere apologies',
                  'Adjust catering and seating arrangements'
                ]
              },
              {
                suggestion: 'Optimize space usage',
                description: 'Use venue space more efficiently to reduce rental area',
                potentialSavings: 300,
                difficulty: 'low',
                impact: 'medium',
                steps: [
                  'Work with venue coordinator to maximize space efficiency',
                  'Consider removing separate lounge area',
                  'Combine ceremony and cocktail spaces'
                ]
              }
            ]
          },
          {
            categoryId: 'cat2',
            categoryName: 'Catering',
            currentAmount: 7500,
            optimizedAmount: 6500,
            savings: 1000,
            detailedSuggestions: [
              {
                suggestion: 'Select budget-friendly menu options',
                description: 'Choose simpler dishes that still impress',
                potentialSavings: 500,
                difficulty: 'low',
                impact: 'medium',
                steps: [
                  'Review menu options with caterer',
                  'Select 2-3 entrée options instead of 4-5',
                  'Replace premium ingredients with quality alternatives',
                  'Opt for seasonal vegetables and fruits'
                ]
              },
              {
                suggestion: 'Limit beverage service duration',
                description: 'Serve alcohol for 4 hours instead of 6',
                potentialSavings: 300,
                difficulty: 'medium',
                impact: 'medium',
                steps: [
                  'Discuss timeline with caterer/bartender',
                  'Plan ceremony and dinner timing to compress bar service',
                  'Offer non-alcoholic specialty drinks as alternatives'
                ]
              }
            ]
          }
        ],
        recommendationsToMaintain: [
          'Keep venue and catering as high priority - these significantly impact guest experience',
          'Consider weekend vs. weekday events for potential venue discounts',
          'Book vendors during off-season for better rates'
        ],
        warnings: [
          'Reducing entertainment budget may impact guest experience',
          'Ensure backup plans for DIY decorations',
          'Be cautious about reducing guest count - it may affect dynamics'
        ],
        alternativeStrategies: [
          {
            strategy: 'Phased Payment Plan',
            description: 'Spread payments over time to improve cash flow',
            benefits: [
              'Better financial management',
              'Potential interest earnings on retained funds',
              'Flexibility for last-minute adjustments'
            ],
            considerations: [
              'Check for early payment discounts',
              'Verify late payment penalties',
              'Ensure cash reserves for emergencies'
            ]
          },
          {
            strategy: 'Hybrid Approach',
            description: 'Mix DIY elements with professional services',
            benefits: [
              'Cost savings without compromising quality',
              'Personal touches that reflect your style',
              'Engagement of friends and family in the process'
            ],
            considerations: [
              'Allocate time for DIY projects',
              'Quality control for all elements',
              'Backup plans for professional assistance if needed'
            ]
          }
        ],
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async provideCostOptimizationAdvice(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.aiService.provideCostOptimizationAdvice(eventId, body);
  }

  @Post('timeline-generator')
  @ApiOperation({ summary: 'Generate detailed event timeline and checklist' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        eventType: { 
          type: 'string', 
          enum: ['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'],
          description: 'Required' 
        },
        eventDate: { type: 'string', format: 'date', description: 'Required' },
        guestCount: { type: 'number', minimum: 1, description: 'Number of guests (Optional)' },
        location: { type: 'string', description: 'City, State (Optional)' },
        budget: { type: 'number', minimum: 0, description: 'Overall budget (Optional)' },
        preferences: {
          type: 'object',
          properties: {
            style: { type: 'string', description: 'Preferred style/theme (Optional)' },
            complexity: { type: 'string', enum: ['simple', 'moderate', 'complex'], description: 'Event complexity (Optional)' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Event timeline and checklist generated successfully',
    schema: {
      example: {
        timelineId: 'timeline1',
        eventId: 'event1',
        eventType: 'wedding',
        eventDate: '2024-12-25',
        timeline: [
          {
            phase: 'Planning Phase (12-6 months before)',
            startDate: '2023-12-25',
            endDate: '2024-06-25',
            duration: '6 months',
            activities: [
              {
                taskId: 'task1',
                title: 'Set event date and budget',
                description: 'Finalize event date and establish realistic budget',
                dueDate: '2023-12-31',
                priority: 'high',
                estimatedTime: '2 hours',
                dependencies: [],
                status: 'pending',
                assignedTo: 'Event Planner'
              },
              {
                taskId: 'task2',
                title: 'Book venue',
                description: 'Research and book ceremony and reception venues',
                dueDate: '2024-01-31',
                priority: 'high',
                estimatedTime: '10 hours',
                dependencies: ['task1'],
                status: 'pending',
                assignedTo: 'Event Planner'
              },
              {
                taskId: 'task3',
                title: 'Create guest list',
                description: 'Draft preliminary guest list with contact information',
                dueDate: '2024-02-15',
                priority: 'medium',
                estimatedTime: '5 hours',
                dependencies: ['task1'],
                status: 'pending',
                assignedTo: 'Event Planner'
              }
            ],
            milestones: [
              {
                milestoneId: 'milestone1',
                title: 'Venue secured',
                dueDate: '2024-01-31',
                status: 'pending'
              }
            ],
            budgetAllocation: 30
          },
          {
            phase: 'Preparation Phase (5-1 months before)',
            startDate: '2024-07-25',
            endDate: '2024-11-25',
            duration: '4 months',
            activities: [
              {
                taskId: 'task4',
                title: 'Book key vendors',
                description: 'Book photographer, caterer, florist, and entertainment',
                dueDate: '2024-08-31',
                priority: 'high',
                estimatedTime: '15 hours',
                dependencies: ['task2'],
                status: 'pending',
                assignedTo: 'Event Planner'
              },
              {
                taskId: 'task5',
                title: 'Send invitations',
                description: 'Design and send formal invitations',
                dueDate: '2024-10-15',
                priority: 'high',
                estimatedTime: '20 hours',
                dependencies: ['task3'],
                status: 'pending',
                assignedTo: 'Event Planner'
              }
            ],
            milestones: [
              {
                milestoneId: 'milestone2',
                title: 'Major vendors booked',
                dueDate: '2024-08-31',
                status: 'pending'
              },
              {
                milestoneId: 'milestone3',
                title: 'Invitations sent',
                dueDate: '2024-10-15',
                status: 'pending'
              }
            ],
            budgetAllocation: 50
          },
          {
            phase: 'Final Weeks (4 weeks before)',
            startDate: '2024-11-26',
            endDate: '2024-12-25',
            duration: '4 weeks',
            activities: [
              {
                taskId: 'task6',
                title: 'Final vendor confirmations',
                description: 'Confirm all details with vendors and finalize timeline',
                dueDate: '2024-12-18',
                priority: 'high',
                estimatedTime: '8 hours',
                dependencies: ['task4', 'task5'],
                status: 'pending',
                assignedTo: 'Event Planner'
              },
              {
                taskId: 'task7',
                title: 'Final guest count confirmation',
                description: 'Collect RSVPs and finalize headcount with caterer',
                dueDate: '2024-12-20',
                priority: 'high',
                estimatedTime: '3 hours',
                dependencies: ['task5'],
                status: 'pending',
                assignedTo: 'Event Planner'
              }
            ],
            milestones: [
              {
                milestoneId: 'milestone4',
                title: 'Event ready',
                dueDate: '2024-12-24',
                status: 'pending'
              }
            ],
            budgetAllocation: 20
          }
        ],
        checklist: [
          {
            categoryId: 'category1',
            categoryName: 'Venue & Vendors',
            items: [
              {
                itemId: 'item1',
                title: 'Signed venue contract',
                description: 'Ensure all terms are understood and agreed upon',
                completed: false,
                dueDate: '2024-01-31',
                priority: 'high'
              },
              {
                itemId: 'item2',
                title: 'Vendor contracts signed',
                description: 'Photographer, caterer, florist, entertainment',
                completed: false,
                dueDate: '2024-08-31',
                priority: 'high'
              }
            ]
          },
          {
            categoryId: 'category2',
            categoryName: 'Guests & Invitations',
            items: [
              {
                itemId: 'item3',
                title: 'Save-the-date cards sent',
                description: 'Sent to all potential guests 6+ months in advance',
                completed: false,
                dueDate: '2024-06-25',
                priority: 'medium'
              },
              {
                itemId: 'item4',
                title: 'Formal invitations sent',
                description: 'Sent 6-8 weeks before event',
                completed: false,
                dueDate: '2024-10-15',
                priority: 'high'
              }
            ]
          }
        ],
        recommendations: [
          'Create a shared calendar with all key dates and deadlines',
          'Set up automatic reminders for important tasks',
          'Regularly review and update timeline as event approaches',
          'Build buffer time for unexpected delays or changes'
        ],
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async generateEventTimeline(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.aiService.generateEventTimeline(eventId, body);
  }

  @Post('theme-suggestions')
  @ApiOperation({ summary: 'Get event theme and decoration suggestions' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        eventType: { 
          type: 'string', 
          enum: ['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'],
          description: 'Required' 
        },
        preferences: {
          type: 'object',
          properties: {
            style: { type: 'string', description: 'Preferred style/theme' },
            colors: { 
              type: 'array', 
              items: { type: 'string', format: 'hex-color' },
              description: 'Preferred color scheme (Optional)' 
            },
            season: { type: 'string', description: 'Season of event (Optional)' },
            location: { type: 'string', description: 'Venue type/location characteristics (Optional)' },
            budget: { type: 'number', minimum: 0, description: 'Decoration budget (Optional)' },
            guestCount: { type: 'number', minimum: 1, description: 'Number of guests (Optional)' }
          }
        },
        additionalInfo: { type: 'string', maxLength: 1000, description: 'Additional information about vision, preferences, etc. (Optional)' }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Theme and decoration suggestions generated successfully',
    schema: {
      example: {
        suggestionsId: 'suggestions1',
        eventId: 'event1',
        eventType: 'wedding',
        themes: [
          {
            themeId: 'theme1',
            name: 'Enchanted Garden',
            description: 'Romantic outdoor theme with floral arrangements and soft lighting',
            style: 'elegant',
            colors: ['#8B0000', '#FFD700', '#FFFFFF', '#228B22'],
            season: 'spring',
            estimatedCost: 5000,
            confidenceScore: 0.92,
            elements: [
              {
                elementId: 'element1',
                name: 'Floral Arch',
                description: 'Ceremony backdrop with cascading blooms',
                estimatedCost: 800,
                vendors: ['Florist'],
                diyDifficulty: 'hard',
                timeRequired: '4 hours'
              },
              {
                elementId: 'element2',
                name: 'String Lights',
                description: 'Fairy lights throughout venue for ambiance',
                estimatedCost: 300,
                vendors: ['Event Rental Company'],
                diyDifficulty: 'easy',
                timeRequired: '2 hours'
              }
            ],
            suggestedVendors: [
              {
                category: 'Florist',
                description: 'Seasonal flowers and greenery specialist',
                notes: 'Book 3-4 months in advance for peak seasons'
              },
              {
                category: 'Decorator',
                description: 'Full-service event decorator with garden theme experience',
                notes: 'Can coordinate with florist for cohesive look'
              }
            ],
            sampleLayout: {
              ceremony: 'Floral arch with aisle runner, guest seating in curved rows',
              cocktail: 'Garden-style mingling area with low tables and ambient lighting',
              reception: 'Round tables with centerpieces, dance floor surrounded by lighting'
            }
          }
        ],
        recommendations: [
          'Consider seasonal flowers to reduce costs while maintaining beauty',
          'Use candles and string lights for ambient lighting instead of expensive fixtures',
          'Create DIY centerpieces with simple materials like mason jars and wildflowers',
          'Rent decorative items instead of purchasing for one-time use'
        ],
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async suggestThemes(@Param('eventId') eventId: string, @Body() body: any) {
    return await this.aiService.suggestThemes(eventId, body);
  }

  @Post('feedback')
  @ApiOperation({ summary: 'Provide feedback on AI-generated suggestions' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        suggestionId: { type: 'string', description: 'ID of the AI suggestion being rated (Required)' },
        rating: { type: 'number', minimum: 1, maximum: 5, description: 'Rating from 1-5 (Required)' },
        feedback: { type: 'string', maxLength: 500, description: 'Detailed feedback (Optional)' },
        suggestionsUsed: { 
          type: 'array', 
          items: { type: 'string' },
          description: 'Which specific suggestions were implemented (Optional)' 
        },
        outcome: { 
          type: 'string', 
          enum: ['helpful', 'somewhat_helpful', 'not_helpful'],
          description: 'Overall outcome assessment (Optional)' 
        }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Feedback recorded successfully',
    schema: {
      example: {
        feedbackId: 'feedback1',
        suggestionId: 'suggestion1',
        userId: 'user1',
        rating: 5,
        feedback: 'The budget breakdown was extremely helpful and accurate',
        suggestionsUsed: ['Venue allocation', 'Catering breakdown'],
        outcome: 'helpful',
        createdAt: '2023-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async collectAIFeedback(@Body() body: any) {
    return await this.aiService.collectAIFeedback(body);
  }
}