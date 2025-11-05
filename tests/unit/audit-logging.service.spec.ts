import { Test, TestingModule } from '@nestjs/testing';
import { AuditLoggingService, AuditAction, AuditEntityType } from '../../src/infrastructure/audit-logging.service';

describe('AuditLoggingService', () => {
  let service: AuditLoggingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AuditLoggingService],
    }).compile();

    service = module.get<AuditLoggingService>(AuditLoggingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('log', () => {
    it('should create an audit log entry', async () => {
      const userId = 'user-123';
      const entityId = 'entity-456';
      const entityType = AuditEntityType.USER;
      const action = AuditAction.CREATE;
      const details = { test: 'details' };
      
      const entry = await service.log(userId, entityId, entityType, action, details);
      
      expect(entry).toBeDefined();
      expect(entry.userId).toBe(userId);
      expect(entry.entityId).toBe(entityId);
      expect(entry.entityType).toBe(entityType);
      expect(entry.action).toBe(action);
      expect(entry.details).toEqual(details);
      expect(entry.timestamp).toBeDefined();
    });
  });

  describe('logLogin', () => {
    it('should log a user login', async () => {
      const userId = 'user-123';
      const ipAddress = '192.168.1.1';
      const userAgent = 'Mozilla/5.0';
      
      const entry = await service.logLogin(userId, ipAddress, userAgent);
      
      expect(entry).toBeDefined();
      expect(entry.userId).toBe(userId);
      expect(entry.action).toBe(AuditAction.LOGIN);
      expect(entry.details?.ipAddress).toBe(ipAddress);
      expect(entry.details?.userAgent).toBe(userAgent);
    });
  });

  describe('logLogout', () => {
    it('should log a user logout', async () => {
      const userId = 'user-123';
      const ipAddress = '192.168.1.1';
      const userAgent = 'Mozilla/5.0';
      
      const entry = await service.logLogout(userId, ipAddress, userAgent);
      
      expect(entry).toBeDefined();
      expect(entry.userId).toBe(userId);
      expect(entry.action).toBe(AuditAction.LOGOUT);
      expect(entry.details?.ipAddress).toBe(ipAddress);
      expect(entry.details?.userAgent).toBe(userAgent);
    });
  });

  describe('logCreate', () => {
    it('should log entity creation', async () => {
      const userId = 'user-123';
      const entityId = 'entity-456';
      const entityType = AuditEntityType.EVENT;
      const newValue = { name: 'Test Event', type: 'WEDDING' };
      
      const entry = await service.logCreate(userId, entityId, entityType, newValue);
      
      expect(entry).toBeDefined();
      expect(entry.userId).toBe(userId);
      expect(entry.entityId).toBe(entityId);
      expect(entry.entityType).toBe(entityType);
      expect(entry.action).toBe(AuditAction.CREATE);
      expect(entry.newValue).toEqual(newValue);
    });
  });

  describe('logUpdate', () => {
    it('should log entity update', async () => {
      const userId = 'user-123';
      const entityId = 'entity-456';
      const entityType = AuditEntityType.VENDOR;
      const previousValue = { name: 'Old Name', category: 'CATERING' };
      const newValue = { name: 'New Name', category: 'CATERING' };
      
      const entry = await service.logUpdate(userId, entityId, entityType, previousValue, newValue);
      
      expect(entry).toBeDefined();
      expect(entry.userId).toBe(userId);
      expect(entry.entityId).toBe(entityId);
      expect(entry.entityType).toBe(entityType);
      expect(entry.action).toBe(AuditAction.UPDATE);
      expect(entry.previousValue).toEqual(previousValue);
      expect(entry.newValue).toEqual(newValue);
    });
  });

  describe('logDelete', () => {
    it('should log entity deletion', async () => {
      const userId = 'user-123';
      const entityId = 'entity-456';
      const entityType = AuditEntityType.BOOKING;
      const previousValue = { status: 'CONFIRMED', amount: 5000 };
      
      const entry = await service.logDelete(userId, entityId, entityType, previousValue);
      
      expect(entry).toBeDefined();
      expect(entry.userId).toBe(userId);
      expect(entry.entityId).toBe(entityId);
      expect(entry.entityType).toBe(entityType);
      expect(entry.action).toBe(AuditAction.DELETE);
      expect(entry.previousValue).toEqual(previousValue);
    });
  });

  describe('logSoftDelete', () => {
    it('should log entity soft deletion', async () => {
      const userId = 'user-123';
      const entityId = 'entity-456';
      const entityType = AuditEntityType.MESSAGE;
      const previousValue = { content: 'Test message', status: 'SENT' };
      
      const entry = await service.logSoftDelete(userId, entityId, entityType, previousValue);
      
      expect(entry).toBeDefined();
      expect(entry.userId).toBe(userId);
      expect(entry.entityId).toBe(entityId);
      expect(entry.entityType).toBe(entityType);
      expect(entry.action).toBe(AuditAction.SOFT_DELETE);
      expect(entry.previousValue).toEqual(previousValue);
      expect(entry.newValue?.isDeleted).toBe(true);
    });
  });

  describe('logPaymentProcessing', () => {
    it('should log payment processing', async () => {
      const userId = 'user-123';
      const paymentId = 'payment-456';
      const amount = 5000;
      const method = 'CARD';
      const status = 'COMPLETED';
      
      const entry = await service.logPaymentProcessing(userId, paymentId, amount, method, status);
      
      expect(entry).toBeDefined();
      expect(entry.userId).toBe(userId);
      expect(entry.entityId).toBe(paymentId);
      expect(entry.entityType).toBe(AuditEntityType.PAYMENT);
      expect(entry.action).toBe(AuditAction.PAYMENT_PROCESS);
      expect(entry.details?.amount).toBe(amount);
      expect(entry.details?.method).toBe(method);
      expect(entry.details?.status).toBe(status);
    });
  });

  describe('logSuspiciousActivity', () => {
    it('should log suspicious activity', async () => {
      const userId = 'user-123';
      const activityType = 'MULTIPLE_FAILED_LOGINS';
      const ipAddress = '192.168.1.100';
      const userAgent = 'Suspicious Browser';
      const details = { attempts: 5, timeframe: '1 minute' };
      
      const entry = await service.logSuspiciousActivity(userId, activityType, ipAddress, userAgent, details);
      
      expect(entry).toBeDefined();
      expect(entry.userId).toBe(userId);
      expect(entry.action).toBe(AuditAction.SUSPICIOUS_ACTIVITY);
      expect(entry.details?.activityType).toBe(activityType);
      expect(entry.details?.ipAddress).toBe(ipAddress);
      expect(entry.details?.userAgent).toBe(userAgent);
      expect(entry.details?.attempts).toBe(details.attempts);
    });
  });

  describe('logRateLimitExceeded', () => {
    it('should log rate limit exceeded', async () => {
      const userId = 'user-123';
      const endpoint = '/api/v1/events';
      const ipAddress = '192.168.1.100';
      const userAgent = 'Aggressive Client';
      
      const entry = await service.logRateLimitExceeded(userId, endpoint, ipAddress, userAgent);
      
      expect(entry).toBeDefined();
      expect(entry.userId).toBe(userId);
      expect(entry.action).toBe(AuditAction.RATE_LIMIT_EXCEEDED);
      expect(entry.details?.endpoint).toBe(endpoint);
      expect(entry.details?.ipAddress).toBe(ipAddress);
      expect(entry.details?.userAgent).toBe(userAgent);
    });
  });
});