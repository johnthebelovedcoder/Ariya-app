import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app/app.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../src/database/entities/user.entity';
import { Event } from '../../src/database/entities/event.entity';
import { Vendor } from '../../src/database/entities/vendor.entity';
import { Booking } from '../../src/database/entities/booking.entity';
import { Payment } from '../../src/database/entities/payment.entity';
import { EventTemplate } from '../../src/database/entities/event-template.entity';
import { PortfolioItem } from '../../src/database/entities/portfolio-item.entity';
import { RegistryContribution } from '../../src/database/entities/registry-contribution.entity';
import { Message } from '../../src/database/entities/message.entity';
import { Review } from '../../src/database/entities/review.entity';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

describe('Complete User Journey (Integration)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  
  // User credentials
  const plannerCredentials = {
    email: 'planner@example.com',
    password: 'PlannerPass123!',
    name: 'Jane Planner',
  };
  
  const vendorCredentials = {
    email: 'vendor@example.com',
    password: 'VendorPass123!',
    name: 'ABC Catering',
  };
  
  // Authentication tokens
  let plannerToken: string;
  let vendorToken: string;
  
  // Created entities
  let plannerId: string;
  let vendorId: string;
  let eventId: string;
  let bookingId: string;
  let paymentId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(getRepositoryToken(User))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        findOneBy: jest.fn(),
        save: jest.fn().mockImplementation(async (entity) => {
          if (entity.email === plannerCredentials.email) {
            plannerId = 'user-planner-123';
            return {
              id: plannerId,
              ...entity,
              password: await bcrypt.hash(entity.password, 12),
            };
          } else if (entity.email === vendorCredentials.email) {
            vendorId = 'user-vendor-456';
            return {
              id: vendorId,
              ...entity,
              password: await bcrypt.hash(entity.password, 12),
            };
          }
          return entity;
        }),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(Event))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        findOneBy: jest.fn(),
        save: jest.fn().mockImplementation((entity) => {
          eventId = 'event-123';
          return {
            id: eventId,
            ...entity,
            userId: plannerId,
          };
        }),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(Vendor))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        findOneBy: jest.fn(),
        save: jest.fn().mockImplementation((entity) => {
          return {
            id: 'vendor-123',
            ...entity,
            userId: vendorId,
            categoryId: entity.category,
          };
        }),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(Booking))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        findOneBy: jest.fn(),
        save: jest.fn().mockImplementation((entity) => {
          bookingId = 'booking-123';
          return {
            id: bookingId,
            ...entity,
            userId: plannerId,
            vendorId: 'vendor-123',
            eventId: eventId,
          };
        }),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(Payment))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        findOneBy: jest.fn(),
        save: jest.fn().mockImplementation((entity) => {
          paymentId = 'payment-123';
          return {
            id: paymentId,
            ...entity,
            userId: plannerId,
            vendorId: 'vendor-123',
            bookingId: bookingId,
            customerFee: entity.amount * 0.03,
            vendorCommission: entity.amount * 0.07,
            platformRevenue: entity.amount * 0.10,
            completedAt: new Date(),
          };
        }),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(EventTemplate))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        findOneBy: jest.fn(),
        save: jest.fn().mockImplementation((entity) => {
          return {
            id: 'template-123',
            ...entity,
            userId: plannerId,
          };
        }),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(PortfolioItem))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        findOneBy: jest.fn(),
        save: jest.fn().mockImplementation((entity) => {
          return {
            id: 'portfolio-123',
            ...entity,
            vendorId: 'vendor-123',
          };
        }),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(RegistryContribution))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        findOneBy: jest.fn(),
        save: jest.fn().mockImplementation((entity) => {
          return {
            id: 'contribution-123',
            ...entity,
            eventId: eventId,
          };
        }),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(Message))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        findOneBy: jest.fn(),
        save: jest.fn().mockImplementation((entity) => {
          return {
            id: 'message-123',
            ...entity,
            senderId: plannerId,
            receiverId: vendorId,
          };
        }),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(Review))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        findOneBy: jest.fn(),
        save: jest.fn().mockImplementation((entity) => {
          return {
            id: 'review-123',
            ...entity,
            userId: plannerId,
            vendorId: 'vendor-123',
            bookingId: bookingId,
          };
        }),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    jwtService = moduleFixture.get<JwtService>(JwtService);
    
    // Mock JWT service to generate tokens
    jest.spyOn(jwtService, 'sign').mockImplementation((payload: any) => {
      if (payload.email === plannerCredentials.email) {
        return 'planner-jwt-token';
      } else if (payload.email === vendorCredentials.email) {
        return 'vendor-jwt-token';
      }
      return 'generic-jwt-token';
    });
    
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Phase 1: User Registration and Authentication', () => {
    it('should register a planner user', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(plannerCredentials)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.email).toBe(plannerCredentials.email);
      expect(response.body.name).toBe(plannerCredentials.name);
      expect(response.body.role).toBe('PLANNER');
    });

    it('should register a vendor user', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(vendorCredentials)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.email).toBe(vendorCredentials.email);
      expect(response.body.name).toBe(vendorCredentials.name);
      expect(response.body.role).toBe('VENDOR');
    });

    it('should authenticate planner user and return JWT token', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: plannerCredentials.email,
          password: plannerCredentials.password,
        })
        .expect(201);

      expect(response.body).toHaveProperty('access_token');
      expect(response.body).toHaveProperty('user');
      plannerToken = response.body.access_token;
    });

    it('should authenticate vendor user and return JWT token', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: vendorCredentials.email,
          password: vendorCredentials.password,
        })
        .expect(201);

      expect(response.body).toHaveProperty('access_token');
      expect(response.body).toHaveProperty('user');
      vendorToken = response.body.access_token;
    });
  });

  describe('Phase 2: Event Planning and Vendor Setup', () => {
    it('should create an event for the planner', async () => {
      const eventDto = {
        name: 'Sarah & John\'s Wedding',
        type: 'WEDDING',
        date: '2025-12-25T15:00:00Z',
        location: 'Grand Ballroom, NYC',
        budget: 50000,
      };

      const response = await request(app.getHttpServer())
        .post('/events')
        .set('Authorization', `Bearer ${plannerToken}`)
        .send(eventDto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe(eventDto.name);
      expect(response.body.type).toBe(eventDto.type);
      expect(response.body.budget).toBe(eventDto.budget);
    });

    it('should create a vendor profile', async () => {
      const vendorDto = {
        name: 'ABC Premium Catering',
        category: 'CATERING',
        description: 'Premium catering services for weddings and corporate events',
        location: 'New York, NY',
        contactEmail: 'info@abccatering.com',
        contactPhone: '+1234567890',
        website: 'https://abccatering.com',
      };

      const response = await request(app.getHttpServer())
        .post('/vendors')
        .set('Authorization', `Bearer ${vendorToken}`)
        .send(vendorDto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe(vendorDto.name);
      expect(response.body.category).toBe(vendorDto.category);
      expect(response.body.isActive).toBe(true);
    });

    it('should add portfolio items to vendor profile', async () => {
      const portfolioDto = {
        title: 'Wedding Catering Package',
        description: 'Complete wedding catering with premium menu options',
        images: ['image1.jpg', 'image2.jpg'],
        category: 'WEDDING',
      };

      const response = await request(app.getHttpServer())
        .post(`/vendors/vendor-123/portfolio`)
        .set('Authorization', `Bearer ${vendorToken}`)
        .send(portfolioDto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe(portfolioDto.title);
      expect(response.body.description).toBe(portfolioDto.description);
    });
  });

  describe('Phase 3: Booking and Payment Process', () => {
    it('should create a booking between planner and vendor', async () => {
      const bookingDto = {
        eventId: eventId,
        vendorId: 'vendor-123',
        amount: 5000,
        bookingDate: '2025-12-20T10:00:00Z',
        details: {
          menu: 'Premium Wedding Package',
          guests: 150,
        },
      };

      const response = await request(app.getHttpServer())
        .post('/bookings')
        .set('Authorization', `Bearer ${plannerToken}`)
        .send(bookingDto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.status).toBe('PENDING');
      expect(response.body.amount).toBe(bookingDto.amount);
    });

    it('should process payment for the booking', async () => {
      const paymentDto = {
        bookingId: bookingId,
        amount: 5000,
        method: 'CARD',
        token: 'tok_visa_debit', // Mock payment token
      };

      const response = await request(app.getHttpServer())
        .post('/payments/process')
        .set('Authorization', `Bearer ${plannerToken}`)
        .send(paymentDto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.status).toBe('COMPLETED');
      expect(response.body.amount).toBe(paymentDto.amount);
      expect(response.body.completedAt).toBeDefined();
    });
  });

  describe('Phase 4: Communication and Review', () => {
    it('should allow planner and vendor to message each other', async () => {
      const messageDto = {
        receiverId: vendorId,
        content: 'Hi, I wanted to confirm the details for our upcoming wedding catering.',
        subject: 'Wedding Catering Confirmation',
      };

      const response = await request(app.getHttpServer())
        .post('/messages')
        .set('Authorization', `Bearer ${plannerToken}`)
        .send(messageDto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.content).toBe(messageDto.content);
      expect(response.body.senderId).toBe(plannerId);
      expect(response.body.receiverId).toBe(vendorId);
    });

    it('should allow vendor to respond to the message', async () => {
      const messageDto = {
        receiverId: plannerId,
        content: 'Hello! Yes, I can confirm all the details. Looking forward to the event!',
        subject: 'Re: Wedding Catering Confirmation',
      };

      const response = await request(app.getHttpServer())
        .post('/messages')
        .set('Authorization', `Bearer ${vendorToken}`)
        .send(messageDto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.content).toBe(messageDto.content);
      expect(response.body.senderId).toBe(vendorId);
      expect(response.body.receiverId).toBe(plannerId);
    });

    it('should allow planner to leave a review for the vendor', async () => {
      const reviewDto = {
        vendorId: 'vendor-123',
        bookingId: bookingId,
        rating: 5,
        comment: 'Exceptional service! The catering was perfect for our wedding.',
      };

      const response = await request(app.getHttpServer())
        .post('/reviews')
        .set('Authorization', `Bearer ${plannerToken}`)
        .send(reviewDto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.rating).toBe(reviewDto.rating);
      expect(response.body.comment).toBe(reviewDto.comment);
      expect(response.body.userId).toBe(plannerId);
      expect(response.body.vendorId).toBe('vendor-123');
    });
  });

  describe('Phase 5: Event Management and Registry', () => {
    it('should allow planner to create event website', async () => {
      const websiteDto = {
        eventId: eventId,
        subdomain: 'sarahandjohn-wedding',
        theme: 'elegant',
        customizationOptions: {
          colors: ['#ffffff', '#000000'],
          fontFamily: 'Georgia',
        },
        aboutContent: 'Welcome to Sarah and John\'s wedding website!',
        isPublic: true,
      };

      const response = await request(app.getHttpServer())
        .post('/event-website')
        .set('Authorization', `Bearer ${plannerToken}`)
        .send(websiteDto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.subdomain).toBe(websiteDto.subdomain);
      expect(response.body.isPublic).toBe(true);
    });

    it('should allow planner to create event registry', async () => {
      const registryDto = {
        eventId: eventId,
        isActive: true,
        isPublic: true,
        registryItems: [
          {
            name: 'KitchenAid Stand Mixer',
            description: '5-quart stainless steel stand mixer',
            price: 399.99,
            url: 'https://store.kitchenaid.com/mixer',
            imageUrl: 'mixer.jpg',
            priority: 'HIGH',
          },
        ],
      };

      const response = await request(app.getHttpServer())
        .post('/registry')
        .set('Authorization', `Bearer ${plannerToken}`)
        .send(registryDto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.eventId).toBe(eventId);
      expect(response.body.isActive).toBe(true);
    });

    it('should allow guests to contribute to registry', async () => {
      const contributionDto = {
        registryId: 'registry-123',
        amount: 100,
        contributorName: 'Mike Smith',
        contributorEmail: 'mike@example.com',
        message: 'Congratulations on your wedding!',
      };

      const response = await request(app.getHttpServer())
        .post('/registry/contributions')
        .send(contributionDto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.amount).toBe(contributionDto.amount);
      expect(response.body.contributorName).toBe(contributionDto.contributorName);
    });
  });

  describe('Phase 6: Analytics and Reporting', () => {
    it('should provide payment analytics for admin', async () => {
      // Mock admin authentication
      const adminToken = jwtService.sign({
        sub: 'admin-123',
        email: 'admin@example.com',
        role: 'ADMIN',
      });

      const response = await request(app.getHttpServer())
        .get('/payments/analytics')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('totalRevenue');
      expect(response.body).toHaveProperty('totalPayments');
      expect(response.body).toHaveProperty('paymentMethods');
    });

    it('should provide vendor performance analytics', async () => {
      const response = await request(app.getHttpServer())
        .get(`/vendors/vendor-123/analytics`)
        .set('Authorization', `Bearer ${vendorToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('bookingCount');
      expect(response.body).toHaveProperty('totalRevenue');
      expect(response.body).toHaveProperty('averageRating');
    });

    it('should provide user analytics dashboard', async () => {
      const response = await request(app.getHttpServer())
        .get('/users/analytics')
        .set('Authorization', `Bearer ${plannerToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('totalEvents');
      expect(response.body).toHaveProperty('totalBookings');
      expect(response.body).toHaveProperty('totalSpent');
    });
  });
});