import { Test, TestingModule } from '@nestjs/testing';
import { PaymentsService } from '../../src/payments/payments.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../../src/database/entities/payment.entity';
import { Booking } from '../../src/database/entities/booking.entity';
import { Vendor } from '../../src/database/entities/vendor.entity';
import { User } from '../../src/database/entities/user.entity';
import { Payout } from '../../src/database/entities/payout.entity';
import { ListingPurchase } from '../../src/database/entities/listing-purchase.entity';

describe('PaymentsService (performance)', () => {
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

  describe('Performance Tests', () => {
    it('should process payments quickly', async () => {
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

      // Measure execution time
      const startTime = process.hrtime.bigint();
      
      const result = await service.processPayment(userId, processPaymentDto);
      
      const endTime = process.hrtime.bigint();
      const executionTime = Number(endTime - startTime) / 1000000; // Convert to milliseconds

      expect(result).toBeDefined();
      expect(result.status).toBe('COMPLETED');
      expect(executionTime).toBeLessThan(100); // Should complete in less than 100ms
    });

    it('should handle concurrent payment processing', async () => {
      const userId = 'user-123';
      const processPaymentDtos = Array.from({ length: 10 }, (_, i) => ({
        bookingId: `booking-${i}`,
        amount: 5000 + i * 100,
        method: 'CARD' as const,
        token: `token-${i}`,
      }));

      const mockBooking = {
        id: 'booking-1',
        userId: 'user-123',
        vendorId: 'vendor-789',
        status: 'PENDING',
        user: { id: 'user-123' },
        vendor: { id: 'vendor-789' },
      } as any;

      const mockPayment = {
        id: 'payment-123',
        bookingId: 'booking-1',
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

      jest.spyOn(bookingRepository, 'findOne').mockResolvedValue(mockBooking);
      jest.spyOn(paymentRepository, 'save').mockResolvedValue(mockPayment);
      jest.spyOn(bookingRepository, 'save').mockResolvedValue(mockUpdatedBooking);
      jest.spyOn(vendorRepository, 'findOne').mockResolvedValue(mockVendor);
      jest.spyOn(vendorRepository, 'save').mockResolvedValue(mockUpdatedVendor);
      jest.spyOn(paymentRepository, 'findOne').mockResolvedValue(mockPayment);

      // Process payments concurrently
      const startTime = process.hrtime.bigint();
      
      const promises = processPaymentDtos.map(dto => 
        service.processPayment(userId, dto)
      );
      
      const results = await Promise.all(promises);
      
      const endTime = process.hrtime.bigint();
      const executionTime = Number(endTime - startTime) / 1000000; // Convert to milliseconds

      expect(results).toHaveLength(10);
      expect(results.every(r => r.status === 'COMPLETED')).toBe(true);
      expect(executionTime).toBeLessThan(500); // Should complete 10 payments in less than 500ms
    });

    it('should retrieve payment stats quickly', async () => {
      const mockTotalPayments = 1000;
      const mockCompletedPayments = 850;
      const mockTotalRevenue = { totalRevenue: '500000' };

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

      // Measure execution time
      const startTime = process.hrtime.bigint();
      
      const result = await service.getPaymentStats();
      
      const endTime = process.hrtime.bigint();
      const executionTime = Number(endTime - startTime) / 1000000; // Convert to milliseconds

      expect(result).toBeDefined();
      expect(result.totalPayments).toBe(mockTotalPayments);
      expect(result.completedPayments).toBe(mockCompletedPayments);
      expect(result.totalRevenue).toBe(parseFloat(mockTotalRevenue.totalRevenue) || 0);
      expect(executionTime).toBeLessThan(50); // Should complete in less than 50ms
    });

    it('should handle bulk refund operations efficiently', async () => {
      const refundPaymentDtos = Array.from({ length: 50 }, (_, i) => ({
        paymentId: `payment-${i}`,
        amount: 5000 + i * 100,
        reason: 'Customer request',
      }));

      const mockPayment = {
        id: 'payment-1',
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

      jest.spyOn(paymentRepository, 'findOne').mockResolvedValue(mockPayment);
      jest.spyOn(paymentRepository, 'save').mockResolvedValue(mockRefundedPayment);

      // Process refunds
      const startTime = process.hrtime.bigint();
      
      const promises = refundPaymentDtos.map(dto => 
        service.refund(dto)
      );
      
      const results = await Promise.all(promises);
      
      const endTime = process.hrtime.bigint();
      const executionTime = Number(endTime - startTime) / 1000000; // Convert to milliseconds

      expect(results).toHaveLength(50);
      expect(results.every(r => r.status === 'REFUNDED')).toBe(true);
      expect(executionTime).toBeLessThan(1000); // Should complete 50 refunds in less than 1 second
    });
  });
});