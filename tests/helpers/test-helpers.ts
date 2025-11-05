import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../src/database/entities/user.entity';
import { Event } from '../../src/database/entities/event.entity';
import { Vendor } from '../../src/database/entities/vendor.entity';
import { Booking } from '../../src/database/entities/booking.entity';
import { Payment } from '../../src/database/entities/payment.entity';
import { Message } from '../../src/database/entities/message.entity';
import { Review } from '../../src/database/entities/review.entity';
import { RegistryContribution } from '../../src/database/entities/registry-contribution.entity';
import { PortfolioItem } from '../../src/database/entities/portfolio-item.entity';
import { EventTemplate } from '../../src/database/entities/event-template.entity';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

// Mock repository factory
export const createMockRepository = <T>() => ({
  find: jest.fn(),
  findOne: jest.fn(),
  findOneBy: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  count: jest.fn(),
  createQueryBuilder: jest.fn().mockReturnThis(),
});

// Test user factory
export const createTestUser = (overrides = {}): User => {
  return {
    id: 'user-123',
    email: 'test@example.com',
    name: 'Test User',
    password: 'hashedPassword123',
    role: 'PLANNER',
    isActive: true,
    isVerified: true,
    isSuspended: false,
    failedLoginAttempts: 0,
    lockoutUntil: null,
    tokenVersion: 1,
    lastLoginAt: new Date(),
    passwordChangedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    events: [],
    bookings: [],
    payments: [],
    sentMessages: [],
    receivedMessages: [],
    contributions: [],
    eventTemplates: [],
    analytics: [],
    moderationLogs: [],
    contentForModeration: [],
    transactionFees: [],
    subscriptions: [],
    activityLogs: [],
    payouts: [],
    listingPurchases: [],
    integrations: [],
    ...overrides,
  } as User;
};

// Test event factory
export const createTestEvent = (overrides = {}): Event => {
  return {
    id: 'event-123',
    name: 'Test Event',
    type: 'WEDDING',
    date: new Date('2025-12-25'),
    location: 'New York, NY',
    budget: 50000,
    isCompleted: false,
    userId: 'user-123',
    user: createTestUser(),
    bookings: [],
    website: null,
    registryItems: [],
    guests: [],
    seatingArrangements: [],
    budgetItems: [],
    checklistItems: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  } as Event;
};

// Test vendor factory
export const createTestVendor = (overrides = {}): Vendor => {
  return {
    id: 'vendor-123',
    name: 'Test Vendor',
    category: 'CATERING',
    rating: 4.5,
    isActive: true,
    isFeatured: false,
    bookingCount: 10,
    userId: 'user-456',
    user: createTestUser({ id: 'user-456', email: 'vendor@example.com' }),
    bookings: [],
    payments: [],
    reviews: [],
    portfolioItems: [],
    availabilities: [],
    analytics: [],
    transactionFees: [],
    payouts: [],
    listingPurchases: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  } as Vendor;
};

// Test booking factory
export const createTestBooking = (overrides = {}): Booking => {
  return {
    id: 'booking-123',
    status: 'CONFIRMED',
    amount: 5000,
    bookingDate: new Date('2025-12-20'),
    userId: 'user-123',
    vendorId: 'vendor-123',
    eventId: 'event-123',
    user: createTestUser(),
    vendor: createTestVendor(),
    event: createTestEvent(),
    payment: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  } as Booking;
};

// Test payment factory
export const createTestPayment = (overrides = {}): Payment => {
  return {
    id: 'payment-123',
    amount: 5000,
    status: 'COMPLETED',
    method: 'CARD',
    transactionId: 'txn-456',
    userId: 'user-123',
    vendorId: 'vendor-123',
    bookingId: 'booking-123',
    customerFee: 150,
    vendorCommission: 350,
    platformRevenue: 500,
    completedAt: new Date(),
    isRefunded: false,
    refundedAt: null,
    user: createTestUser(),
    vendor: createTestVendor(),
    booking: createTestBooking(),
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  } as Payment;
};

// Mock JWT service
export const mockJwtService = {
  sign: jest.fn().mockImplementation((payload) => {
    return `mock-jwt-token-for-${payload.sub || payload.email}`;
  }),
  verify: jest.fn().mockImplementation((token) => {
    return { sub: 'user-123', email: 'test@example.com' };
  }),
  decode: jest.fn().mockImplementation((token) => {
    return { sub: 'user-123', email: 'test@example.com' };
  }),
};

// Mock bcrypt functions
export const mockBcrypt = {
  hash: jest.fn().mockImplementation(async (data, saltOrRounds) => {
    return `hashed_${data}`;
  }),
  compare: jest.fn().mockImplementation(async (data, encrypted) => {
    return encrypted === `hashed_${data}`;
  }),
};

// Test authentication helper
export const authenticateUser = async (
  module: TestingModule,
  userId: string = 'user-123'
): Promise<string> => {
  const jwtService = module.get<JwtService>(JwtService);
  return jwtService.sign({ sub: userId, email: 'test@example.com' });
};

// Test repository setup helper
export const setupTestRepositories = (module: TestingModule) => {
  return {
    userRepository: module.get<Repository<User>>(getRepositoryToken(User)),
    eventRepository: module.get<Repository<Event>>(getRepositoryToken(Event)),
    vendorRepository: module.get<Repository<Vendor>>(getRepositoryToken(Vendor)),
    bookingRepository: module.get<Repository<Booking>>(getRepositoryToken(Booking)),
    paymentRepository: module.get<Repository<Payment>>(getRepositoryToken(Payment)),
    messageRepository: module.get<Repository<Message>>(getRepositoryToken(Message)),
    reviewRepository: module.get<Repository<Review>>(getRepositoryToken(Review)),
    contributionRepository: module.get<Repository<RegistryContribution>>(
      getRepositoryToken(RegistryContribution)
    ),
    portfolioItemRepository: module.get<Repository<PortfolioItem>>(
      getRepositoryToken(PortfolioItem)
    ),
    templateRepository: module.get<Repository<EventTemplate>>(
      getRepositoryToken(EventTemplate)
    ),
  };
};

// Test data cleanup helper
export const cleanupTestData = () => {
  jest.clearAllMocks();
  jest.resetAllMocks();
};

// Test error factory
export const createTestError = (
  message: string,
  statusCode: number = 500
): Error & { status?: number; response?: any } => {
  const error = new Error(message) as Error & { status?: number; response?: any };
  error.status = statusCode;
  error.response = {
    message,
    statusCode,
  };
  return error;
};

// Test success response factory
export const createTestSuccessResponse = (data: any, message: string = 'Success') => {
  return {
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  };
};

// Wait helper for async tests
export const waitFor = (milliseconds: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
};

// Retry helper for flaky tests
export const retry = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> => {
  let lastError: Error;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i < maxRetries - 1) {
        await waitFor(delay);
      }
    }
  }

  throw lastError;
};