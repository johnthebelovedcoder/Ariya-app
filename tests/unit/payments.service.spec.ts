import { Test, TestingModule } from '@nestjs/testing';
import { PaymentsService } from '../payments/payments.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Payment } from '../src/database/entities/payment.entity';
import { Booking } from '../src/database/entities/booking.entity';
import { User } from '../src/database/entities/user.entity';
import { Vendor } from '../src/database/entities/vendor.entity';
import { Repository } from 'typeorm';
import { PaystackService } from '../src/utils/paystack.service';

describe('PaymentsService', () => {
  let service: PaymentsService;
  let paymentRepository: Repository<Payment>;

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
          provide: getRepositoryToken(User),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(Vendor),
          useClass: Repository,
        },
      ],
    })
      .overrideProvider(getRepositoryToken(Payment))
      .useValue({
        create: jest.fn(),
        save: jest.fn(),
        findOne: jest.fn(),
        find: jest.fn(),
        update: jest.fn(),
        remove: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(Booking))
      .useValue({
        findOne: jest.fn(),
        save: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(User))
      .useValue({
        findOne: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(Vendor))
      .useValue({
        findOne: jest.fn(),
      })
      .compile();

    service = module.get<PaymentsService>(PaymentsService);
    paymentRepository = module.get<Repository<Payment>>(getRepositoryToken(Payment));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should initialize payment successfully', async () => {
    const userId = 'test-user-id';
    const initializePaymentDto = {
      email: 'test@example.com',
      amount: 1000,
    };

    // Mock the necessary methods
    jest.spyOn(service['userRepository'], 'findOne').mockResolvedValue({ id: userId } as any);
    jest.spyOn(service['paymentRepository'], 'save').mockResolvedValue({ id: 'test-payment-id', status: 'PENDING' } as any);
    jest.spyOn(PaystackService, 'initializePayment').mockResolvedValue({
      data: {
        authorization_url: 'https://paystack.com/pay',
        access_code: 'test-access-code',
        reference: 'test-ref'
      }
    });

    const result = await service.initializePayment(userId, initializePaymentDto as any);
    
    expect(result).toHaveProperty('paymentId');
    expect(result).toHaveProperty('authorization_url');
  });
});