import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsService } from '../notifications/notifications.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Notification } from '../src/database/entities/notification.entity';
import { User } from '../src/database/entities/user.entity';
import { Repository } from 'typeorm';

describe('NotificationsService', () => {
  let service: NotificationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsService,
        {
          provide: getRepositoryToken(Notification),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(User),
          useClass: Repository,
        },
      ],
    })
      .overrideProvider(getRepositoryToken(Notification))
      .useValue({
        create: jest.fn(),
        save: jest.fn(),
        findOne: jest.fn(),
        find: jest.fn(),
        count: jest.fn(),
        delete: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(User))
      .useValue({
        findOne: jest.fn(),
      })
      .compile();

    service = module.get<NotificationsService>(NotificationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a notification', async () => {
    const userId = 'test-user-id';
    const createNotificationDto = {
      type: 'SYSTEM',
      title: 'Test Notification',
      message: 'This is a test notification',
    };

    const mockNotification = {
      id: 'test-id',
      ...createNotificationDto,
      userId,
      isRead: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    jest.spyOn(service['userRepository'], 'findOne').mockResolvedValue({ id: userId } as any);
    jest.spyOn(service['notificationRepository'], 'save').mockResolvedValue(mockNotification as any);

    const result = await service.createNotification(userId, createNotificationDto as any);
    
    expect(result).toEqual(mockNotification);
    expect(result.userId).toBe(userId);
  });

  it('should get unread count', async () => {
    const userId = 'test-user-id';
    const unreadCount = 5;

    jest.spyOn(service['notificationRepository'], 'count').mockResolvedValue(unreadCount);

    const result = await service.getUnreadCount(userId);
    
    expect(result).toBe(unreadCount);
  });
});