import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { PaymentsModule } from '../../src/payments/payments.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Payment } from '../../src/database/entities/payment.entity';
import { Booking } from '../../src/database/entities/booking.entity';
import { Vendor } from '../../src/database/entities/vendor.entity';
import { User } from '../../src/database/entities/user.entity';
import { Payout } from '../../src/database/entities/payout.entity';
import { ListingPurchase } from '../../src/database/entities/listing-purchase.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

describe('PaymentsController (e2e)', () => {
  let app: INestApplication;
  let paymentRepository: Repository<Payment>;
  let bookingRepository: Repository<Booking>;
  let vendorRepository: Repository<Vendor>;
  let userRepository: Repository<User>;
  let payoutRepository: Repository<Payout>;
  let listingPurchaseRepository: Repository<ListingPurchase>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        PaymentsModule,
        TypeOrmModule.forFeature([
          Payment,
          Booking,
          Vendor,
          User,
          Payout,
          ListingPurchase,
        ]),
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

    app = moduleFixture.createNestApplication();
    await app.init();

    paymentRepository = moduleFixture.get<Repository<Payment>>(getRepositoryToken(Payment));
    bookingRepository = moduleFixture.get<Repository<Booking>>(getRepositoryToken(Booking));
    vendorRepository = moduleFixture.get<Repository<Vendor>>(getRepositoryToken(Vendor));
    userRepository = moduleFixture.get<Repository<User>>(getRepositoryToken(User));
    payoutRepository = moduleFixture.get<Repository<Payout>>(getRepositoryToken(Payout));
    listingPurchaseRepository = moduleFixture.get<Repository<ListingPurchase>>(getRepositoryToken(ListingPurchase));
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/payments (POST)', () => {
    it('should create a new payment', () => {
      const createPaymentDto = {
        bookingId: 'booking-123',
        amount: 5000,
        method: 'CARD',
        transactionId: 'txn-456',
      };

      const mockPayment = {
        id: 'payment-123',
        bookingId: 'booking-123',
        userId: 'user-789',
        vendorId: 'vendor-789',
        amount: 5000,
        method: 'CARD',
        transactionId: 'txn-456',
        status: 'PENDING',
        customerFee: 150,
        vendorCommission: 350,
        platformRevenue: 500,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(paymentRepository, 'save').mockResolvedValue(mockPayment as any);

      return request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', 'Bearer fake-jwt-token')
        .send(createPaymentDto)
        .expect(201)
        .expect(res => {
          expect(res.body).toBeDefined();
          expect(res.body.id).toBeDefined();
          expect(res.body.amount).toBe(createPaymentDto.amount);
          expect(res.body.method).toBe(createPaymentDto.method);
          expect(res.body.transactionId).toBe(createPaymentDto.transactionId);
          expect(res.body.status).toBe('PENDING');
        });
    });
  });

  describe('/payments/process (POST)', () => {
    it('should process a payment', () => {
      const processPaymentDto = {
        bookingId: 'booking-123',
        amount: 5000,
        method: 'CARD',
        token: 'payment-token-123',
      };

      const mockPayment = {
        id: 'payment-123',
        bookingId: 'booking-123',
        userId: 'user-789',
        vendorId: 'vendor-789',
        amount: 5000,
        method: 'CARD',
        transactionId: 'payment-token-123',
        status: 'COMPLETED',
        customerFee: 150,
        vendorCommission: 350,
        platformRevenue: 500,
        completedAt: new Date(),
      };

      jest.spyOn(paymentRepository, 'save').mockResolvedValue(mockPayment as any);

      return request(app.getHttpServer())
        .post('/payments/process')
        .set('Authorization', 'Bearer fake-jwt-token')
        .send(processPaymentDto)
        .expect(201)
        .expect(res => {
          expect(res.body).toBeDefined();
          expect(res.body.status).toBe('COMPLETED');
          expect(res.body.completedAt).toBeDefined();
        });
    });
  });

  describe('/payments/my-payments (GET)', () => {
    it('should return user payments', () => {
      const mockPayments = [
        {
          id: 'payment-1',
          amount: 5000,
          method: 'CARD',
          status: 'COMPLETED',
          booking: { id: 'booking-1', name: 'Test Event' },
          vendor: { id: 'vendor-1', name: 'Test Vendor' },
        },
        {
          id: 'payment-2',
          amount: 3000,
          method: 'BANK_TRANSFER',
          status: 'PENDING',
          booking: { id: 'booking-2', name: 'Another Event' },
          vendor: { id: 'vendor-2', name: 'Another Vendor' },
        },
      ];

      jest.spyOn(paymentRepository, 'find').mockResolvedValue(mockPayments as any);

      return request(app.getHttpServer())
        .get('/payments/my-payments')
        .set('Authorization', 'Bearer fake-jwt-token')
        .expect(200)
        .expect(res => {
          expect(res.body).toBeDefined();
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body).toHaveLength(2);
          expect(res.body[0].id).toBe('payment-1');
          expect(res.body[1].id).toBe('payment-2');
        });
    });
  });

  describe('/payments/booking/:bookingId (GET)', () => {
    it('should return payments for a booking', () => {
      const bookingId = 'booking-123';
      const mockPayments = [
        {
          id: 'payment-1',
          amount: 5000,
          method: 'CARD',
          status: 'COMPLETED',
          user: { id: 'user-1', name: 'Test User' },
          vendor: { id: 'vendor-1', name: 'Test Vendor' },
        },
      ];

      jest.spyOn(paymentRepository, 'find').mockResolvedValue(mockPayments as any);

      return request(app.getHttpServer())
        .get(`/payments/booking/${bookingId}`)
        .set('Authorization', 'Bearer fake-jwt-token')
        .expect(200)
        .expect(res => {
          expect(res.body).toBeDefined();
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body).toHaveLength(1);
          expect(res.body[0].id).toBe('payment-1');
          expect(res.body[0].amount).toBe(5000);
        });
    });
  });

  describe('/payments/vendor/:vendorId (GET)', () => {
    it('should return payments for a vendor', () => {
      const vendorId = 'vendor-123';
      const mockPayments = [
        {
          id: 'payment-1',
          amount: 5000,
          method: 'CARD',
          status: 'COMPLETED',
          user: { id: 'user-1', name: 'Test User' },
          booking: { id: 'booking-1', name: 'Test Event' },
        },
        {
          id: 'payment-2',
          amount: 3000,
          method: 'BANK_TRANSFER',
          status: 'PENDING',
          user: { id: 'user-2', name: 'Another User' },
          booking: { id: 'booking-2', name: 'Another Event' },
        },
      ];

      jest.spyOn(paymentRepository, 'find').mockResolvedValue(mockPayments as any);

      return request(app.getHttpServer())
        .get(`/payments/vendor/${vendorId}`)
        .set('Authorization', 'Bearer fake-jwt-token')
        .expect(200)
        .expect(res => {
          expect(res.body).toBeDefined();
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body).toHaveLength(2);
          expect(res.body[0].id).toBe('payment-1');
          expect(res.body[1].id).toBe('payment-2');
        });
    });
  });

  describe('/payments/:id (GET)', () => {
    it('should return a specific payment', () => {
      const paymentId = 'payment-123';
      const mockPayment = {
        id: paymentId,
        amount: 5000,
        method: 'CARD',
        status: 'COMPLETED',
        user: { id: 'user-1', name: 'Test User' },
        booking: { id: 'booking-1', name: 'Test Event' },
        vendor: { id: 'vendor-1', name: 'Test Vendor' },
      };

      jest.spyOn(paymentRepository, 'findOne').mockResolvedValue(mockPayment as any);

      return request(app.getHttpServer())
        .get(`/payments/${paymentId}`)
        .set('Authorization', 'Bearer fake-jwt-token')
        .expect(200)
        .expect(res => {
          expect(res.body).toBeDefined();
          expect(res.body.id).toBe(paymentId);
          expect(res.body.amount).toBe(5000);
          expect(res.body.method).toBe('CARD');
          expect(res.body.status).toBe('COMPLETED');
        });
    });
  });

  describe('/payments/refund (POST)', () => {
    it('should refund a payment', () => {
      const refundPaymentDto = {
        paymentId: 'payment-123',
        amount: 5000,
        reason: 'Customer request',
      };

      const mockPayment = {
        id: 'payment-123',
        amount: 5000,
        method: 'CARD',
        status: 'REFUNDED',
        isRefunded: true,
        refundedAt: new Date(),
      };

      jest.spyOn(paymentRepository, 'findOne').mockResolvedValue(mockPayment as any);
      jest.spyOn(paymentRepository, 'save').mockResolvedValue(mockPayment as any);

      return request(app.getHttpServer())
        .post('/payments/refund')
        .set('Authorization', 'Bearer fake-jwt-token')
        .send(refundPaymentDto)
        .expect(201)
        .expect(res => {
          expect(res.body).toBeDefined();
          expect(res.body.status).toBe('REFUNDED');
          expect(res.body.isRefunded).toBe(true);
          expect(res.body.refundedAt).toBeDefined();
        });
    });
  });

  describe('/payments/stats (GET)', () => {
    it('should return payment statistics', () => {
      const mockStats = {
        totalPayments: 100,
        completedPayments: 85,
        totalRevenue: 50000,
      };

      jest.spyOn(paymentRepository, 'count').mockImplementation(({ where }: any) => {
        if (where && where.status) {
          return Promise.resolve(85);
        }
        return Promise.resolve(100);
      });

      jest.spyOn(paymentRepository, 'createQueryBuilder').mockReturnValue({
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue({ totalRevenue: '50000' }),
      } as any);

      return request(app.getHttpServer())
        .get('/payments/stats')
        .set('Authorization', 'Bearer fake-jwt-token')
        .expect(200)
        .expect(res => {
          expect(res.body).toBeDefined();
          expect(res.body.totalPayments).toBe(100);
          expect(res.body.completedPayments).toBe(85);
          expect(res.body.totalRevenue).toBe(50000);
        });
    });
  });

  describe('/payments/payouts (POST)', () => {
    it('should create a new payout', () => {
      const createPayoutDto = {
        amount: 10000,
        vendorId: 'vendor-123',
        destination: 'bank-account-456',
        description: 'Monthly vendor payout',
      };

      const mockPayout = {
        id: 'payout-123',
        amount: 10000,
        vendorId: 'vendor-123',
        destination: 'bank-account-456',
        description: 'Monthly vendor payout',
        status: 'PENDING',
      };

      jest.spyOn(payoutRepository, 'save').mockResolvedValue(mockPayout as any);

      return request(app.getHttpServer())
        .post('/payments/payouts')
        .set('Authorization', 'Bearer fake-jwt-token')
        .send(createPayoutDto)
        .expect(201)
        .expect(res => {
          expect(res.body).toBeDefined();
          expect(res.body.id).toBe('payout-123');
          expect(res.body.amount).toBe(10000);
          expect(res.body.status).toBe('PENDING');
        });
    });
  });

  describe('/payments/listings (POST)', () => {
    it('should create a new listing purchase', () => {
      const createPurchaseDto = {
        type: 'PREMIUM',
        amount: 5000,
        vendorId: 'vendor-123',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
        details: { feature: 'premium_listing' },
      };

      const mockPurchase = {
        id: 'purchase-123',
        type: 'PREMIUM',
        amount: 5000,
        vendorId: 'vendor-123',
        startDate: new Date(createPurchaseDto.startDate),
        endDate: new Date(createPurchaseDto.endDate),
        details: createPurchaseDto.details,
        status: 'ACTIVE',
        isActive: true,
      };

      jest.spyOn(listingPurchaseRepository, 'save').mockResolvedValue(mockPurchase as any);

      return request(app.getHttpServer())
        .post('/payments/listings')
        .set('Authorization', 'Bearer fake-jwt-token')
        .send(createPurchaseDto)
        .expect(201)
        .expect(res => {
          expect(res.body).toBeDefined();
          expect(res.body.id).toBe('purchase-123');
          expect(res.body.amount).toBe(5000);
          expect(res.body.status).toBe('ACTIVE');
          expect(res.body.isActive).toBe(true);
        });
    });
  });
});