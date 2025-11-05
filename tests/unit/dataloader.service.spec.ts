import { Test, TestingModule } from '@nestjs/testing';
import { DataLoaderService } from '../../src/infrastructure/dataloader.service';

describe('DataLoaderService', () => {
  let service: DataLoaderService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DataLoaderService],
    }).compile();

    service = module.get<DataLoaderService>(DataLoaderService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('loadUser', () => {
    it('should load a user by ID', async () => {
      const userId = 'user-123';
      const user = await service.loadUser(userId);
      
      expect(user).toBeDefined();
      expect(user.id).toBe(userId);
      expect(user.email).toBeDefined();
      expect(user.name).toBeDefined();
    });
  });

  describe('loadEvent', () => {
    it('should load an event by ID', async () => {
      const eventId = 'event-123';
      const event = await service.loadEvent(eventId);
      
      expect(event).toBeDefined();
      expect(event.id).toBe(eventId);
      expect(event.name).toBeDefined();
      expect(event.type).toBeDefined();
    });
  });

  describe('loadVendor', () => {
    it('should load a vendor by ID', async () => {
      const vendorId = 'vendor-123';
      const vendor = await service.loadVendor(vendorId);
      
      expect(vendor).toBeDefined();
      expect(vendor.id).toBe(vendorId);
      expect(vendor.name).toBeDefined();
      expect(vendor.category).toBeDefined();
    });
  });

  describe('batch loading', () => {
    it('should load multiple users efficiently', async () => {
      const userIds = ['user-1', 'user-2', 'user-3'];
      const users = await service.loadUsers(userIds);
      
      expect(users).toHaveLength(userIds.length);
      userIds.forEach((id, index) => {
        expect(users[index].id).toBe(id);
      });
    });

    it('should load multiple events efficiently', async () => {
      const eventIds = ['event-1', 'event-2', 'event-3'];
      const events = await service.loadEvents(eventIds);
      
      expect(events).toHaveLength(eventIds.length);
      eventIds.forEach((id, index) => {
        expect(events[index].id).toBe(id);
      });
    });
  });

  describe('cache management', () => {
    it('should clear user cache', () => {
      const userId = 'user-123';
      expect(() => service.clearUserCache(userId)).not.toThrow();
    });

    it('should clear event cache', () => {
      const eventId = 'event-123';
      expect(() => service.clearEventCache(eventId)).not.toThrow();
    });

    it('should clear vendor cache', () => {
      const vendorId = 'vendor-123';
      expect(() => service.clearVendorCache(vendorId)).not.toThrow();
    });

    it('should clear all caches', () => {
      expect(() => service.clearAllCaches()).not.toThrow();
    });
  });
});