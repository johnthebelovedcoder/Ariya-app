import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { Event } from '../database/entities/event.entity';

@Injectable()
export class AiService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
  ) {}

  async generateEventIdeas(data: any): Promise<any> {
    // In a real application, this would use AI to generate event ideas
    // For now, return a placeholder response
    
    // Validate required fields
    if (!data.eventType) {
      throw new Error('Event type is required');
    }
    if (!['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'].includes(data.eventType)) {
      throw new Error('Invalid event type');
    }
    
    // Validate preferences if provided
    if (data.preferences) {
      if (data.preferences.style && !['formal', 'casual', 'rustic', 'elegant', 'modern', 'vintage'].includes(data.preferences.style)) {
        throw new Error('Invalid style preference');
      }
      if (data.preferences.budget && data.preferences.budget < 0) {
        throw new Error('Budget must be non-negative');
      }
      if (data.preferences.guestCount && data.preferences.guestCount < 1) {
        throw new Error('Guest count must be at least 1');
      }
      if (data.preferences.season && !['spring', 'summer', 'fall', 'winter'].includes(data.preferences.season)) {
        throw new Error('Invalid season preference');
      }
    }
    
    // Validate additional info if provided
    if (data.additionalInfo && data.additionalInfo.length > 1000) {
      throw new Error('Additional info must be less than 1000 characters');
    }

    return {
      ideas: [
        {
          ideaId: 'idea-' + Date.now(),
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
      createdAt: new Date()
    };
  }

  async estimateBudget(data: any): Promise<any> {
    // In a real application, this would use AI to estimate event budgets
    // For now, return a placeholder response
    
    // Validate required fields
    if (!data.eventType) {
      throw new Error('Event type is required');
    }
    if (!['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'].includes(data.eventType)) {
      throw new Error('Invalid event type');
    }
    if (!data.guestCount || data.guestCount < 1) {
      throw new Error('Guest count is required and must be at least 1');
    }
    if (!data.location) {
      throw new Error('Location is required');
    }
    
    // Validate budget if provided
    if (data.budget && data.budget < 0) {
      throw new Error('Budget must be non-negative');
    }
    
    // Validate preferences if provided
    if (data.preferences) {
      if (data.preferences.style && !['budget', 'mid-range', 'luxury'].includes(data.preferences.style)) {
        throw new Error('Invalid budget preference');
      }
      if (data.preferences.priorities && !Array.isArray(data.preferences.priorities)) {
        throw new Error('Priorities must be an array');
      }
    }

    return {
      estimateId: 'estimate-' + Date.now(),
      eventType: data.eventType,
      guestCount: data.guestCount,
      location: data.location,
      overallBudget: data.budget || 25000,
      categories: [
        {
          category: 'Venue',
          percentage: 40,
          amount: data.budget ? data.budget * 0.4 : 10000,
          description: 'Includes ceremony and reception space',
          priority: 'high',
          vendorsNeeded: 1,
          notes: 'Book 12+ months in advance'
        },
        {
          category: 'Catering',
          percentage: 30,
          amount: data.budget ? data.budget * 0.3 : 7500,
          description: 'Includes food and beverages for ' + data.guestCount + ' guests',
          priority: 'high',
          vendorsNeeded: 1,
          notes: 'Consider seasonal menu options'
        },
        {
          category: 'Photography',
          percentage: 10,
          amount: data.budget ? data.budget * 0.1 : 2500,
          description: 'Professional event photography',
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
      createdAt: new Date()
    };
  }

  async getVendorRecommendations(eventId: string, data: any): Promise<any> {
    // In a real application, this would use AI to recommend vendors
    // For now, return a placeholder response
    
    // Validate required fields
    if (!data.location) {
      throw new Error('Location is required');
    }
    
    // Validate event type if provided
    if (data.eventType && !['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'].includes(data.eventType)) {
      throw new Error('Invalid event type');
    }
    
    // Validate budget if provided
    if (data.budget && data.budget < 0) {
      throw new Error('Budget must be non-negative');
    }
    
    // Validate guest count if provided
    if (data.guestCount && data.guestCount < 1) {
      throw new Error('Guest count must be at least 1');
    }
    
    // Validate categories if provided
    if (data.categories && !Array.isArray(data.categories)) {
      throw new Error('Categories must be an array');
    }
    
    // Validate preferences if provided
    if (data.preferences) {
      if (data.preferences.budgetPreference && !['budget', 'mid-range', 'luxury'].includes(data.preferences.budgetPreference)) {
        throw new Error('Invalid budget preference');
      }
      if (data.preferences.exclusivity && typeof data.preferences.exclusivity !== 'boolean') {
        throw new Error('Exclusivity must be a boolean');
      }
    }

    return {
      recommendationsId: 'rec-' + Date.now(),
      eventId,
      eventType: data.eventType || 'wedding',
      location: data.location,
      categories: [
        {
          category: 'Venue',
          recommendations: [
            {
              vendorId: 'vendor-' + Date.now(),
              businessName: 'Grand Ballroom',
              category: 'Venue',
              description: 'Elegant ballroom with chandeliers',
              location: data.location,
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
              vendorId: 'vendor-' + (Date.now() + 1),
              businessName: 'Gourmet Catering Co.',
              category: 'Catering',
              description: 'Fine dining caterers specializing in fusion cuisine',
              location: data.location,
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
      createdAt: new Date()
    };
  }

  async breakDownBudget(eventId: string, data: any): Promise<any> {
    // In a real application, this would use AI to break down event budgets
    // For now, return a placeholder response
    
    // Validate required fields
    if (!data.totalBudget || data.totalBudget < 0) {
      throw new Error('Total budget is required and must be non-negative');
    }
    
    if (!['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'].includes(data.eventType)) {
      throw new Error('Invalid event type');
    }
    
    // Validate guest count if provided
    if (data.guestCount && data.guestCount < 1) {
      throw new Error('Guest count must be at least 1');
    }
    
    // Validate priorities if provided
    if (data.priorities && !Array.isArray(data.priorities)) {
      throw new Error('Priorities must be an array');
    }

    return {
      breakdownId: 'breakdown-' + Date.now(),
      eventId,
      eventType: data.eventType,
      totalBudget: data.totalBudget,
      guestCount: data.guestCount || 100,
      categories: [
        {
          categoryId: 'cat-' + Date.now(),
          name: 'Venue',
          description: 'Ceremony and reception space',
          percentage: 40,
          amount: data.totalBudget * 0.4,
          priority: 'high',
          suggestedVendors: 1,
          items: [
            {
              itemName: 'Venue rental',
              description: 'Ballroom rental for ceremony and reception',
              estimatedCost: data.totalBudget * 0.4 * 0.8,
              priority: 'high',
              notes: 'Includes setup and basic decorations'
            },
            {
              itemName: 'Catering deposit',
              description: 'Initial deposit for catering services',
              estimatedCost: data.totalBudget * 0.4 * 0.2,
              priority: 'high',
              notes: 'Typically 25-50% of total catering cost'
            }
          ]
        },
        {
          categoryId: 'cat-' + (Date.now() + 1),
          name: 'Catering',
          description: 'Food and beverages for guests',
          percentage: 30,
          amount: data.totalBudget * 0.3,
          priority: 'high',
          suggestedVendors: 1,
          items: [
            {
              itemName: 'Main course',
              description: 'Three-course meal for ' + (data.guestCount || 100) + ' guests',
              estimatedCost: data.totalBudget * 0.3 * 0.8,
              priority: 'high',
              notes: 'Includes vegetarian and special diet options'
            },
            {
              itemName: 'Beverages',
              description: 'Open bar and non-alcoholic drinks',
              estimatedCost: data.totalBudget * 0.3 * 0.2,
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
      createdAt: new Date()
    };
  }

  async optimizeBudget(eventId: string, data: any): Promise<any> {
    // In a real application, this would use AI to optimize budgets
    // For now, return a placeholder response
    
    // Validate required fields
    if (!data.currentBudget || !data.currentBudget.total || data.currentBudget.total < 0) {
      throw new Error('Current budget total is required and must be non-negative');
    }
    
    if (!data.currentBudget.categories || !Array.isArray(data.currentBudget.categories)) {
      throw new Error('Budget categories are required and must be an array');
    }
    
    if (!['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'].includes(data.eventType)) {
      throw new Error('Invalid event type');
    }
    
    // Validate guest count if provided
    if (data.guestCount && data.guestCount < 1) {
      throw new Error('Guest count must be at least 1');
    }
    
    // Validate target savings if provided
    if (data.targetSavings && data.targetSavings < 0) {
      throw new Error('Target savings must be non-negative');
    }
    
    // Validate priorities to maintain if provided
    if (data.prioritiesToMaintain && !Array.isArray(data.prioritiesToMaintain)) {
      throw new Error('Priorities to maintain must be an array');
    }

    // Calculate potential savings (10% of total budget as example)
    const currentTotal = data.currentBudget.total;
    const optimizedTotal = data.targetSavings ? currentTotal - data.targetSavings : currentTotal * 0.9;
    const savings = currentTotal - optimizedTotal;
    const savingsPercentage = (savings / currentTotal) * 100;

    return {
      optimizationId: 'opt-' + Date.now(),
      eventId,
      currentTotal,
      optimizedTotal,
      savings,
      savingsPercentage,
      optimizations: [
        {
          categoryId: 'cat-' + Date.now(),
          categoryName: 'Decorations',
          currentAmount: currentTotal * 0.1,
          optimizedAmount: currentTotal * 0.1 * 0.6,
          savings: currentTotal * 0.1 * 0.4,
          suggestions: [
            'DIY centerpieces using seasonal flowers',
            'Rent decorative items instead of buying',
            'Use string lights instead of elaborate lighting'
          ],
          riskLevel: 'low'
        },
        {
          categoryId: 'cat-' + (Date.now() + 1),
          categoryName: 'Entertainment',
          currentAmount: currentTotal * 0.12,
          optimizedAmount: currentTotal * 0.12 * 0.8,
          savings: currentTotal * 0.12 * 0.2,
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
      createdAt: new Date()
    };
  }

  async generateEventIdeasAdvanced(eventId: string, data: any): Promise<any> {
    // In a real application, this would use AI to generate advanced event ideas
    // For now, return a placeholder response
    
    // Validate required fields
    if (!data.eventType) {
      throw new Error('Event type is required');
    }
    if (!['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'].includes(data.eventType)) {
      throw new Error('Invalid event type');
    }
    
    // Validate preferences if provided
    if (data.preferences) {
      if (data.preferences.budget && data.preferences.budget < 0) {
        throw new Error('Budget must be non-negative');
      }
      if (data.preferences.guestCount && data.preferences.guestCount < 1) {
        throw new Error('Guest count must be at least 1');
      }
    }
    
    // Validate additional info if provided
    if (data.additionalInfo && data.additionalInfo.length > 2000) {
      throw new Error('Additional info must be less than 2000 characters');
    }

    return {
      ideas: [
        {
          ideaId: 'idea-' + Date.now(),
          title: 'Enchanted Garden Wedding',
          description: 'A magical outdoor wedding surrounded by blooming flowers and fairy lights...',
          theme: 'garden',
          style: 'elegant',
          timeline: [
            {
              phase: 'Planning Phase (12-6 months before)',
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
              phase: 'Preparation Phase (5-1 months before)',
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
              phase: 'Final Weeks (Month before)',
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
      createdAt: new Date()
    };
  }

  async provideCostOptimizationAdvice(eventId: string, data: any): Promise<any> {
    // In a real application, this would use AI to provide detailed cost optimization advice
    // For now, return a placeholder response
    
    // Validate required fields
    if (!data.currentBudget || !data.currentBudget.total || data.currentBudget.total < 0) {
      throw new Error('Current budget total is required and must be non-negative');
    }
    
    if (!['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'].includes(data.eventType)) {
      throw new Error('Invalid event type');
    }
    
    // Validate guest count if provided
    if (data.guestCount && data.guestCount < 1) {
      throw new Error('Guest count must be at least 1');
    }
    
    // Validate target savings if provided
    if (data.targetSavings && data.targetSavings < 0) {
      throw new Error('Target savings must be non-negative');
    }
    
    // Validate priorities to maintain if provided
    if (data.prioritiesToMaintain && !Array.isArray(data.prioritiesToMaintain)) {
      throw new Error('Priorities to maintain must be an array');
    }
    
    // Validate additional constraints if provided
    if (data.additionalConstraints && !Array.isArray(data.additionalConstraints)) {
      throw new Error('Additional constraints must be an array');
    }

    // Calculate potential savings (10% of total budget as example)
    const currentTotal = data.currentBudget.total;
    const optimizedTotal = data.targetSavings ? currentTotal - data.targetSavings : currentTotal * 0.9;
    const savings = currentTotal - optimizedTotal;
    const savingsPercentage = (savings / currentTotal) * 100;

    return {
      optimizationId: 'opt-' + Date.now(),
      eventId,
      currentTotal,
      optimizedTotal,
      savings,
      savingsPercentage,
      detailedOptimizations: [
        {
          categoryId: 'cat-' + Date.now(),
          categoryName: 'Venue',
          currentAmount: currentTotal * 0.4,
          optimizedAmount: currentTotal * 0.4 * 0.85,
          savings: currentTotal * 0.4 * 0.15,
          detailedSuggestions: [
            {
              suggestion: 'Negotiate off-peak date',
              description: 'Move event from Saturday to Friday or Sunday',
              potentialSavings: currentTotal * 0.4 * 0.1,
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
              description: 'Reduce guest list from ' + (data.guestCount || 100) + ' to ' + Math.round((data.guestCount || 100) * 0.8) + ' guests',
              potentialSavings: currentTotal * 0.4 * 0.2,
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
              potentialSavings: currentTotal * 0.4 * 0.05,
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
          categoryId: 'cat-' + (Date.now() + 1),
          categoryName: 'Catering',
          currentAmount: currentTotal * 0.3,
          optimizedAmount: currentTotal * 0.3 * 0.9,
          savings: currentTotal * 0.3 * 0.1,
          detailedSuggestions: [
            {
              suggestion: 'Select budget-friendly menu options',
              description: 'Choose simpler dishes that still impress',
              potentialSavings: currentTotal * 0.3 * 0.07,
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
              potentialSavings: currentTotal * 0.3 * 0.03,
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
      createdAt: new Date()
    };
  }

  async generateEventTimeline(eventId: string, data: any): Promise<any> {
    // In a real application, this would use AI to generate event timelines
    // For now, return a placeholder response
    
    // Validate required fields
    if (!data.eventType) {
      throw new Error('Event type is required');
    }
    if (!['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'].includes(data.eventType)) {
      throw new Error('Invalid event type');
    }
    
    if (!data.eventDate) {
      throw new Error('Event date is required');
    }
    
    // Validate date format
    const eventDate = new Date(data.eventDate);
    if (isNaN(eventDate.getTime())) {
      throw new Error('Invalid event date format');
    }
    
    // Validate guest count if provided
    if (data.guestCount && data.guestCount < 1) {
      throw new Error('Guest count must be at least 1');
    }
    
    // Validate budget if provided
    if (data.budget && data.budget < 0) {
      throw new Error('Budget must be non-negative');
    }
    
    // Validate preferences if provided
    if (data.preferences) {
      if (data.preferences.complexity && !['simple', 'moderate', 'complex'].includes(data.preferences.complexity)) {
        throw new Error('Invalid complexity preference');
      }
    }

    return {
      timelineId: 'timeline-' + Date.now(),
      eventId,
      eventType: data.eventType,
      eventDate: data.eventDate,
      timeline: [
        {
          phase: 'Planning Phase (12-6 months before)',
          startDate: new Date(eventDate.getTime() - 26 * 7 * 24 * 60 * 60 * 1000), // 26 weeks ago
          endDate: new Date(eventDate.getTime() - 20 * 7 * 24 * 60 * 60 * 1000), // 20 weeks ago
          duration: '6 months',
          activities: [
            {
              taskId: 'task-' + Date.now(),
              title: 'Set event date and budget',
              description: 'Finalize event date and establish realistic budget',
              dueDate: new Date(eventDate.getTime() - 25 * 7 * 24 * 60 * 60 * 1000), // 25 weeks ago
              priority: 'high',
              estimatedTime: '2 hours',
              dependencies: [],
              status: 'completed',
              assignedTo: 'Event Planner'
            },
            {
              taskId: 'task-' + (Date.now() + 1),
              title: 'Book venue',
              description: 'Research and book ceremony and reception venues',
              dueDate: new Date(eventDate.getTime() - 24 * 7 * 24 * 60 * 60 * 1000), // 24 weeks ago
              priority: 'high',
              estimatedTime: '10 hours',
              dependencies: ['task-' + Date.now()],
              status: 'completed',
              assignedTo: 'Event Planner'
            },
            {
              taskId: 'task-' + (Date.now() + 2),
              title: 'Create guest list',
              description: 'Draft preliminary guest list with contact information',
              dueDate: new Date(eventDate.getTime() - 22 * 7 * 24 * 60 * 60 * 1000), // 22 weeks ago
              priority: 'medium',
              estimatedTime: '5 hours',
              dependencies: ['task-' + Date.now()],
              status: 'pending',
              assignedTo: 'Event Planner'
            }
          ],
          milestones: [
            {
              milestoneId: 'milestone-' + Date.now(),
              title: 'Venue booked',
              dueDate: new Date(eventDate.getTime() - 24 * 7 * 24 * 60 * 60 * 1000), // 24 weeks ago
              status: 'completed'
            }
          ],
          budgetAllocation: 30
        },
        {
          phase: 'Preparation Phase (5-1 months before)',
          startDate: new Date(eventDate.getTime() - 19 * 7 * 24 * 60 * 60 * 1000), // 19 weeks ago
          endDate: new Date(eventDate.getTime() - 3 * 7 * 24 * 60 * 60 * 1000), // 3 weeks ago
          duration: '4 months',
          activities: [
            {
              taskId: 'task-' + (Date.now() + 3),
              title: 'Book key vendors',
              description: 'Book photographer, caterer, florist, and entertainment',
              dueDate: new Date(eventDate.getTime() - 18 * 7 * 24 * 60 * 60 * 1000), // 18 weeks ago
              priority: 'high',
              estimatedTime: '15 hours',
              dependencies: ['task-' + (Date.now() + 1)],
              status: 'pending',
              assignedTo: 'Event Planner'
            },
            {
              taskId: 'task-' + (Date.now() + 4),
              title: 'Send invitations',
              description: 'Design and send formal invitations',
              dueDate: new Date(eventDate.getTime() - 10 * 7 * 24 * 60 * 60 * 1000), // 10 weeks ago
              priority: 'high',
              estimatedTime: '20 hours',
              dependencies: ['task-' + (Date.now() + 2)],
              status: 'pending',
              assignedTo: 'Event Planner'
            }
          ],
          milestones: [
            {
              milestoneId: 'milestone-' + (Date.now() + 1),
              title: 'Major vendors booked',
              dueDate: new Date(eventDate.getTime() - 18 * 7 * 24 * 60 * 60 * 1000), // 18 weeks ago
              status: 'pending'
            },
            {
              milestoneId: 'milestone-' + (Date.now() + 2),
              title: 'Invitations sent',
              dueDate: new Date(eventDate.getTime() - 10 * 7 * 24 * 60 * 60 * 1000), // 10 weeks ago
              status: 'pending'
            }
          ],
          budgetAllocation: 50
        },
        {
          phase: 'Final Weeks (3 weeks to event)',
          startDate: new Date(eventDate.getTime() - 2 * 7 * 24 * 60 * 60 * 1000), // 2 weeks ago
          endDate: eventDate,
          duration: '3 weeks',
          activities: [
            {
              taskId: 'task-' + (Date.now() + 5),
              title: 'Final vendor confirmations',
              description: 'Confirm all details with vendors and finalize timeline',
              dueDate: new Date(eventDate.getTime() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
              priority: 'high',
              estimatedTime: '8 hours',
              dependencies: ['task-' + (Date.now() + 3)],
              status: 'pending',
              assignedTo: 'Event Planner'
            }
          ],
          milestones: [
            {
              milestoneId: 'milestone-' + (Date.now() + 3),
              title: 'Event ready',
              dueDate: new Date(eventDate.getTime() - 24 * 60 * 60 * 1000), // 1 day before
              status: 'pending'
            }
          ],
          budgetAllocation: 20
        }
      ],
      checklist: [
        {
          categoryId: 'category-' + Date.now(),
          categoryName: 'Venue & Vendors',
          items: [
            {
              itemId: 'item-' + Date.now(),
              title: 'Signed venue contract',
              description: 'Ensure all terms are understood and agreed upon',
              completed: true,
              dueDate: new Date(eventDate.getTime() - 24 * 7 * 24 * 60 * 60 * 1000), // 24 weeks ago
              priority: 'high'
            },
            {
              itemId: 'item-' + (Date.now() + 1),
              title: 'Vendor contracts signed',
              description: 'Photographer, caterer, florist, entertainment',
              completed: false,
              dueDate: new Date(eventDate.getTime() - 18 * 7 * 24 * 60 * 60 * 1000), // 18 weeks ago
              priority: 'high'
            }
          ]
        },
        {
          categoryId: 'category-' + (Date.now() + 1),
          categoryName: 'Guests & Invitations',
          items: [
            {
              itemId: 'item-' + (Date.now() + 2),
              title: 'Save-the-date cards sent',
              description: 'Sent to all potential guests',
              completed: false,
              dueDate: new Date(eventDate.getTime() - 14 * 7 * 24 * 60 * 60 * 1000), // 14 weeks ago
              priority: 'medium'
            },
            {
              itemId: 'item-' + (Date.now() + 3),
              title: 'Formal invitations sent',
              description: 'Sent 6-8 weeks before event',
              completed: false,
              dueDate: new Date(eventDate.getTime() - 10 * 7 * 24 * 60 * 60 * 1000), // 10 weeks ago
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
      createdAt: new Date()
    };
  }

  async suggestThemes(eventId: string, data: any): Promise<any> {
    // In a real application, this would use AI to suggest themes
    // For now, return a placeholder response
    
    // Validate required fields
    if (!data.eventType) {
      throw new Error('Event type is required');
    }
    if (!['wedding', 'birthday', 'corporate', 'conference', 'baby_shower', 'kids_party', 'other'].includes(data.eventType)) {
      throw new Error('Invalid event type');
    }
    
    // Validate preferences if provided
    if (data.preferences) {
      // Validate colors if provided
      if (data.preferences.colors && Array.isArray(data.preferences.colors)) {
        const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
        for (const color of data.preferences.colors) {
          if (!hexColorRegex.test(color)) {
            throw new Error('Invalid hex color: ' + color);
          }
        }
      }
      
      // Validate budget if provided
      if (data.preferences.budget && data.preferences.budget < 0) {
        throw new Error('Budget must be non-negative');
      }
      
      // Validate guest count if provided
      if (data.preferences.guestCount && data.preferences.guestCount < 1) {
        throw new Error('Guest count must be at least 1');
      }
    }
    
    // Validate additional info if provided
    if (data.additionalInfo && data.additionalInfo.length > 1000) {
      throw new Error('Additional info must be less than 1000 characters');
    }

    return {
      suggestionsId: 'suggestions-' + Date.now(),
      eventId,
      eventType: data.eventType,
      themes: [
        {
          themeId: 'theme-' + Date.now(),
          name: 'Enchanted Garden',
          description: 'Romantic outdoor theme with floral arrangements and soft lighting',
          style: 'elegant',
          colors: ['#8B0000', '#FFD700', '#FFFFFF', '#228B22'],
          season: 'spring',
          estimatedCost: 5000,
          confidenceScore: 0.92,
          elements: [
            {
              elementId: 'element-' + Date.now(),
              name: 'Floral Arch',
              description: 'Ceremony backdrop with cascading blooms',
              estimatedCost: 800,
              vendors: ['Florist'],
              diyDifficulty: 'hard',
              timeRequired: '4 hours'
            },
            {
              elementId: 'element-' + (Date.now() + 1),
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
      createdAt: new Date()
    };
  }

  async collectAIFeedback(data: any): Promise<any> {
    // In a real application, this would store AI feedback
    // For now, return a placeholder response
    
    // Validate required fields
    if (!data.suggestionId) {
      throw new Error('Suggestion ID is required');
    }
    if (!data.rating || data.rating < 1 || data.rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }
    
    // Validate additional fields if provided
    if (data.feedback && data.feedback.length > 500) {
      throw new Error('Feedback must be less than 500 characters');
    }
    
    if (data.suggestionsUsed && !Array.isArray(data.suggestionsUsed)) {
      throw new Error('Suggestions used must be an array');
    }
    
    if (data.outcome && !['helpful', 'somewhat_helpful', 'not_helpful'].includes(data.outcome)) {
      throw new Error('Outcome must be one of: helpful, somewhat_helpful, not_helpful');
    }

    return {
      feedbackId: 'feedback-' + Date.now(),
      suggestionId: data.suggestionId,
      userId: 'current-user-id', // Would come from JWT in real app
      rating: data.rating,
      feedback: data.feedback || null,
      suggestionsUsed: data.suggestionsUsed || null,
      outcome: data.outcome || 'helpful',
      createdAt: new Date()
    };
  }
}