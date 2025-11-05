import { Injectable } from '@nestjs/common';
import { Cache } from 'cache-manager';

@Injectable()
export class CacheExampleService {
  constructor(
    // Inject the cache manager
    // @Inject(CACHE_MANAGER) private cacheManager: Cache
  ) {}

  // Example method to cache user data
  async getUserProfile(userId: string): Promise<any> {
    // Try to get from cache first
    // const cached = await this.cacheManager.get(`user-profile:${userId}`);
    // if (cached) {
    //   return cached;
    // }

    // If not in cache, fetch from database
    // const userProfile = await this.fetchUserProfileFromDatabase(userId);
    
    // Store in cache for 10 minutes
    // await this.cacheManager.set(`user-profile:${userId}`, userProfile, 600);
    
    // return userProfile;
    
    // For now, return mock data
    return {
      id: userId,
      name: 'John Doe',
      email: 'john@example.com',
      profile: {
        bio: 'Event planner extraordinaire',
        location: 'New York, NY',
        interests: ['weddings', 'corporate events', 'birthdays']
      }
    };
  }

  // Example method to cache vendor data
  async getVendorProfile(vendorId: string): Promise<any> {
    // Try to get from cache first
    // const cached = await this.cacheManager.get(`vendor-profile:${vendorId}`);
    // if (cached) {
    //   return cached;
    // }

    // If not in cache, fetch from database
    // const vendorProfile = await this.fetchVendorProfileFromDatabase(vendorId);
    
    // Store in cache for 15 minutes
    // await this.cacheManager.set(`vendor-profile:${vendorId}`, vendorProfile, 900);
    
    // return vendorProfile;
    
    // For now, return mock data
    return {
      id: vendorId,
      name: 'Elite Catering Co.',
      category: 'CATERING',
      rating: 4.8,
      description: 'Premium catering services for all occasions',
      services: ['Wedding catering', 'Corporate events', 'Birthday parties']
    };
  }

  // Example method to cache event data
  async getEventDetails(eventId: string): Promise<any> {
    // Try to get from cache first
    // const cached = await this.cacheManager.get(`event-details:${eventId}`);
    // if (cached) {
    //   return cached;
    // }

    // If not in cache, fetch from database
    // const eventDetails = await this.fetchEventDetailsFromDatabase(eventId);
    
    // Store in cache for 30 minutes
    // await this.cacheManager.set(`event-details:${eventId}`, eventDetails, 1800);
    
    // return eventDetails;
    
    // For now, return mock data
    return {
      id: eventId,
      name: 'Sarah & John\'s Wedding',
      date: '2025-12-15',
      location: 'Grand Ballroom, NYC',
      description: 'A beautiful wedding celebration',
      guests: 150,
      budget: 50000
    };
  }

  // Example method to invalidate cache when data changes
  async updateUserProfile(userId: string, newData: any): Promise<void> {
    // Update the database
    // await this.updateUserProfileInDatabase(userId, newData);
    
    // Invalidate the cache
    // await this.cacheManager.del(`user-profile:${userId}`);
    
    // For now, do nothing
    console.log(`Updating user profile for ${userId}`);
  }

  // Example method to cache expensive computations
  async getExpensiveCalculation(userId: string): Promise<any> {
    // Try to get from cache first
    // const cached = await this.cacheManager.get(`expensive-calc:${userId}`);
    // if (cached) {
    //   return cached;
    // }

    // Perform expensive calculation
    // const result = await this.performExpensiveCalculation(userId);
    
    // Store in cache for 1 hour
    // await this.cacheManager.set(`expensive-calc:${userId}`, result, 3600);
    
    // return result;
    
    // For now, return mock data
    return {
      userId,
      calculation: 'expensive_result_mock',
      timestamp: new Date(),
      value: Math.random() * 1000
    };
  }

  // Example method to cache API responses
  async getCachedApiResponse(url: string): Promise<any> {
    // Try to get from cache first
    // const cached = await this.cacheManager.get(`api-response:${url}`);
    // if (cached) {
    //   return cached;
    // }

    // Call external API
    // const response = await this.callExternalApi(url);
    
    // Store in cache for 5 minutes
    // await this.cacheManager.set(`api-response:${url}`, response, 300);
    
    // return response;
    
    // For now, return mock data
    return {
      url,
      data: { mock: 'api_response' },
      cached: false,
      timestamp: new Date()
    };
  }

  // Method to clear all user-related cache
  async clearUserCache(userId: string): Promise<void> {
    // await this.cacheManager.del(`user-profile:${userId}`);
    // await this.cacheManager.del(`expensive-calc:${userId}`);
    // Additional cache keys can be deleted here
    console.log(`Clearing cache for user ${userId}`);
  }

  // Method to get cache statistics
  async getCacheStats(): Promise<any> {
    // const stats = await this.cacheManager.store.getClient().info();
    // return stats;
    
    // For now, return mock data
    return {
      hits: 100,
      misses: 20,
      uptime: '2 hours',
      memory: '50MB',
      keys: 150
    };
  }
}