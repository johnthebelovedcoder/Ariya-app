import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentsService } from '../../src/payments/payments.service';
import { Payment } from '../../src/database/entities/payment.entity';
import { Booking } from '../../src/database/entities/booking.entity';
import { Vendor } from '../../src/database/entities/vendor.entity';
import { User } from '../../src/database/entities/user.entity';
import { Payout } from '../../src/database/entities/payout.entity';
import { ListingPurchase } from '../../src/database/entities/listing-purchase.entity';

describe('PaymentsService (integration)', () => {
  let service: PaymentsService;
  let paymentRepository: Repository<Payment>;
  let bookingRepository: Repository<Booking>;
  let vendorRepository: Repository<Vendor>;
  let userRepository: Repository<User>;
  let payoutRepository: Repository<Payout>;
  let listingPurchaseRepository: Repository<ListingPurchase>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        {
          provide: getRepositoryToken(Payment),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(Booking),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(Vendor),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(User),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(Payout),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(ListingPurchase),
          useClass: Repository,
        },
      ],
    })
      .overrideProvider(getRepositoryToken(Payment))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        save: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
        createQueryBuilder: jest.fn().mockReturnThis(),
      })
      .overrideProvider(getRepositoryToken(Booking))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        save: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(Vendor))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        save: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(User))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        save: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(Payout))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        save: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(ListingPurchase))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        save: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      })
      .compile();

    service = module.get<PaymentsService>(PaymentsService);
    paymentRepository = module.get<Repository<Payment>>(getRepositoryToken(Payment));
    bookingRepository = module.get<Repository<Booking>>(getRepositoryToken(Booking));
    vendorRepository = module.get<Repository<Vendor>>(getRepositoryToken(Vendor));
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    payoutRepository = module.get<Repository<Payout>>(getRepositoryToken(Payout));
    listingPurchaseRepository = module.get<Repository<ListingPurchase>>(getRepositoryToken(ListingPurchase));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new payment', async () => {
      const userId = 'user-123';
      const createPaymentDto = {
        bookingId: 'booking-456',
        amount: 5000,
        method: 'CARD' as const,
        transactionId: 'txn-789',
      };

      const mockBooking = {
        id: 'booking-456',
        userId: 'user-123',
        vendorId: 'vendor-789',
        user: { id: 'user-123' },
        vendor: { id: 'vendor-789' },
      } as any;

      const mockPayment = {
        id: 'payment-123',
        bookingId: 'booking-456',
        userId: 'user-123',
        vendorId: 'vendor-789',
        amount: 5000,
        method: 'CARD',
        transactionId: 'txn-789',
        status: 'PENDING',
        customerFee: 150,
        vendorCommission: 350,
        platformRevenue: 500,
      } as any;

      jest.spyOn(bookingRepository, 'findOne').mockResolvedValue(mockBooking);
      jest.spyOn(paymentRepository, 'save').mockResolvedValue(mockPayment);

      const result = await service.create(userId, createPaymentDto);

      expect(result).toBeDefined();
      expect(result.amount).toBe(createPaymentDto.amount);
      expect(result.method).toBe(createPaymentDto.method);
      expect(result.transactionId).toBe(createPaymentDto.transactionId);
      expect(result.status).toBe('PENDING');
    });

    it('should throw error if booking not found', async () => {
      const userId = 'user-123';
      const createPaymentDto = {
        bookingId: 'non-existent-booking',
        amount: 5000,
        method: 'CARD' as const,
        transactionId: 'txn-789',
      };

      jest.spyOn(bookingRepository, 'findOne').mockResolvedValue(null);

      await expect(service.create(userId, createPaymentDto)).rejects.toThrow('Booking not found');
    });
  });

  describe('processPayment', () => {
    it('should process a payment successfully', async () => {
      const userId = 'user-123';
      const processPaymentDto = {
        bookingId: 'booking-456',
        amount: 5000,
        method: 'CARD' as const,
        token: 'token-123',
      };

      const mockBooking = {
        id: 'booking-456',
        userId: 'user-123',
        vendorId: 'vendor-789',
        status: 'PENDING',
        user: { id: 'user-123' },
        vendor: { id: 'vendor-789' },
      } as any;

      const mockPayment = {
        id: 'payment-123',
        bookingId: 'booking-456',
        userId: 'user-123',
        vendorId: 'vendor-789',
        amount: 5000,
        method: 'CARD',
        transactionId: 'token-123',
        status: 'COMPLETED',
        customerFee: 150,
        vendorCommission: 350,
        platformRevenue: 500,
        completedAt: new Date(),
      } as any;

      const mockUpdatedBooking = {
        ...mockBooking,
        status: 'CONFIRMED',
      };

      const mockVendor = {
        id: 'vendor-789',
        bookingCount: 5,
      };

      const mockUpdatedVendor = {
        ...mockVendor,
        bookingCount: 6,
      };

      jest.spyOn(bookingRepository, 'findOne').mockResolvedValueOnce(mockBooking);
      jest.spyOn(paymentRepository, 'save').mockResolvedValueOnce(mockPayment);
      jest.spyOn(bookingRepository, 'save').mockResolvedValueOnce(mockUpdatedBooking);
      jest.spyOn(vendorRepository, 'findOne').mockResolvedValueOnce(mockVendor);
      jest.spyOn(vendorRepository, 'save').mockResolvedValueOnce(mockUpdatedVendor);
      jest.spyOn(paymentRepository, 'findOne').mockResolvedValueOnce(mockPayment);

      const result = await service.processPayment(userId, processPaymentDto);

      expect(result).toBeDefined();
      expect(result.status).toBe('COMPLETED');
      expect(result.completedAt).toBeDefined();
    });
  });

  describe('refund', () => {
    it('should refund a payment successfully', async () => {
      const refundPaymentDto = {
        paymentId: 'payment-123',
        amount: 5000,
        reason: 'Customer request',
      };

      const mockPayment = {
        id: 'payment-123',
        status: 'COMPLETED',
        isRefunded: false,
        amount: 5000,
      } as any;

      const mockRefundedPayment = {
        ...mockPayment,
        status: 'REFUNDED',
        isRefunded: true,
        refundedAt: new Date(),
      } as any;

      jest.spyOn(paymentRepository, 'findOne').mockResolvedValueOnce(mockPayment);
      jest.spyOn(paymentRepository, 'save').mockResolvedValueOnce(mockRefundedPayment);

      const result = await service.refund(refundPaymentDto);

      expect(result).toBeDefined();
      expect(result.status).toBe('REFUNDED');
      expect(result.isRefunded).toBe(true);
      expect(result.refundedAt).toBeDefined();
    });

    it('should throw error if payment not found', async () => {
      const refundPaymentDto = {
        paymentId: 'non-existent-payment',
        amount: 5000,
        reason: 'Customer request',
      };

      jest.spyOn(paymentRepository, 'findOne').mockResolvedValue(null);

      await expect(service.refund(refundPaymentDto)).rejects.toThrow('Payment not found');
    });

    it('should throw error if payment not completed', async () => {
      const refundPaymentDto = {
        paymentId: 'payment-123',
        amount: 5000,
        reason: 'Customer request',
      };

      const mockPayment = {
        id: 'payment-123',
        status: 'PENDING',
        isRefunded: false,
        amount: 5000,
      } as any;

      jest.spyOn(paymentRepository, 'findOne').mockResolvedValue(mockPayment);

      await expect(service.refund(refundPaymentDto)).rejects.toThrow('Cannot refund a payment that is not completed');
    });

    it('should throw error if payment already refunded', async () => {
      const refundPaymentDto = {
        paymentId: 'payment-123',
        amount: 5000,
        reason: 'Customer request',
      };

      const mockPayment = {
        id: 'payment-123',
        status: 'COMPLETED',
        isRefunded: true,
        amount: 5000,
      } as any;

      jest.spyOn(paymentRepository, 'findOne').mockResolvedValue(mockPayment);

      await expect(service.refund(refundPaymentDto)).rejects.toThrow('Payment already refunded');
    });
  });

  describe('createPayout', () => {
    it('should create a new payout', async () => {
      const createPayoutDto = {
        amount: 10000,
        vendorId: 'vendor-123',
        destination: 'bank-account-456',
        description: 'Monthly vendor payout',
      };

      const mockVendor = {
        id: 'vendor-123',
        name: 'Test Vendor',
      } as any;

      const mockPayout = {
        id: 'payout-123',
        amount: 10000,
        vendorId: 'vendor-123',
        destination: 'bank-account-456',
        description: 'Monthly vendor payout',
        status: 'PENDING',
        vendor: mockVendor,
      } as any;

      jest.spyOn(vendorRepository, 'findOne').mockResolvedValue(mockVendor);
      jest.spyOn(payoutRepository, 'save').mockResolvedValue(mockPayout);

      const result = await service.createPayout(createPayoutDto);

      expect(result).toBeDefined();
      expect(result.amount).toBe(createPayoutDto.amount);
      expect(result.vendorId).toBe(createPayoutDto.vendorId);
      expect(result.destination).toBe(createPayoutDto.destination);
      expect(result.description).toBe(createPayoutDto.description);
      expect(result.status).toBe('PENDING');
    });

    it('should throw error if vendor not found', async () => {
      const createPayoutDto = {
        amount: 10000,
        vendorId: 'non-existent-vendor',
        destination: 'bank-account-456',
        description: 'Monthly vendor payout',
      };

      jest.spyOn(vendorRepository, 'findOne').mockResolvedValue(null);

      await expect(service.createPayout(createPayoutDto)).rejects.toThrow('Vendor not found');
    });
  });

  describe('createListingPurchase', () => {
    it('should create a new listing purchase', async () => {
      const createPurchaseDto = {
        type: 'PREMIUM' as const,
        amount: 5000,
        vendorId: 'vendor-123',
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        details: { feature: 'premium_listing' },
      };

      const mockVendor = {
        id: 'vendor-123',
        name: 'Test Vendor',
      } as any;

      const mockPurchase = {
        id: 'purchase-123',
        type: 'PREMIUM',
        amount: 5000,
        vendorId: 'vendor-123',
        startDate: createPurchaseDto.startDate,
        endDate: createPurchaseDto.endDate,
        details: createPurchaseDto.details,
        status: 'ACTIVE',
        isActive: true,
        vendor: mockVendor,
      } as any;

      jest.spyOn(vendorRepository, 'findOne').mockResolvedValue(mockVendor);
      jest.spyOn(listingPurchaseRepository, 'save').mockResolvedValue(mockPurchase);

      const result = await service.createListingPurchase(createPurchaseDto);

      expect(result).toBeDefined();
      expect(result.type).toBe(createPurchaseDto.type);
      expect(result.amount).toBe(createPurchaseDto.amount);
      expect(result.vendorId).toBe(createPurchaseDto.vendorId);
      expect(result.startDate).toEqual(createPurchaseDto.startDate);
      expect(result.endDate).toEqual(createPurchaseDto.endDate);
      expect(result.details).toEqual(createPurchaseDto.details);
      expect(result.status).toBe('ACTIVE');
      expect(result.isActive).toBe(true);
    });

    it('should throw error if vendor not found', async () => {
      const createPurchaseDto = {
        type: 'PREMIUM' as const,
        amount: 5000,
        vendorId: 'non-existent-vendor',
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        details: { feature: 'premium_listing' },
      };

      jest.spyOn(vendorRepository, 'findOne').mockResolvedValue(null);

      await expect(service.createListingPurchase(createPurchaseDto)).rejects.toThrow('Vendor not found');
    });
  });

  describe('getPaymentStats', () => {
    it('should return payment statistics', async () => {
      const mockTotalPayments = 100;
      const mockCompletedPayments = 85;
      const mockTotalRevenue = { totalRevenue: '50000' };

      jest.spyOn(paymentRepository, 'count').mockImplementation(({ where }: any) => {
        if (where && where.status) {
          return Promise.resolve(mockCompletedPayments);
        }
        return Promise.resolve(mockTotalPayments);
      });

      jest.spyOn(paymentRepository, 'createQueryBuilder').mockReturnValue({
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue(mockTotalRevenue),
      } as any);

      const result = await service.getPaymentStats();

      expect(result).toBeDefined();
      expect(result.totalPayments).toBe(mockTotalPayments);
      expect(result.completedPayments).toBe(mockCompletedPayments);
      expect(result.totalRevenue).toBe(parseFloat(mockTotalRevenue.totalRevenue) || 0);
    });
  });
});