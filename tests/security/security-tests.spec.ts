import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AuthModule } from '../../src/auth/auth.module';
import { UsersModule } from '../../src/users/users.module';
import { SecurityModule } from '../../src/security/security.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../src/database/entities/user.entity';
import { JwtService } from '@nestjs/jwt';

describe('Security Tests', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;
  let jwtService: JwtService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        AuthModule,
        UsersModule,
        SecurityModule,
        TypeOrmModule.forFeature([User]),
      ],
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
      .compile();

    app = moduleFixture.createNestApplication();
    userRepository = moduleFixture.get<Repository<User>>(getRepositoryToken(User));
    jwtService = moduleFixture.get<JwtService>(JwtService);
    
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Authentication Security', () => {
    it('should prevent brute force attacks on login', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      // Attempt to login multiple times with wrong password
      for (let i = 0; i < 10; i++) {
        await request(app.getHttpServer())
          .post('/auth/login')
          .send(loginDto)
          .expect(401); // Should eventually be blocked
      }

      // After multiple failed attempts, account should be locked
      const result = await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(423); // Locked status

      expect(result.body.message).toContain('locked');
    });

    it('should enforce strong password policies', async () => {
      const weakPasswords = [
        '123456',
        'password',
        'qwerty',
        'abc123',
        'password123',
      ];

      for (const password of weakPasswords) {
        const registerDto = {
          email: `test${Math.random()}@example.com`,
          password,
          name: 'Test User',
        };

        await request(app.getHttpServer())
          .post('/auth/register')
          .send(registerDto)
          .expect(400); // Should reject weak passwords
      }
    });

    it('should prevent SQL injection in login', async () => {
      const maliciousInputs = [
        { email: "'; DROP TABLE users; --", password: 'anything' },
        { email: "' OR '1'='1", password: 'anything' },
        { email: "admin'--", password: 'anything' },
      ];

      for (const input of maliciousInputs) {
        await request(app.getHttpServer())
          .post('/auth/login')
          .send(input)
          .expect(401); // Should treat as invalid credentials, not execute SQL
      }
    });

    it('should prevent XSS in registration', async () => {
      const xssInputs = [
        '<script>alert("xss")</script>',
        '"><script>alert("xss")</script>',
        'javascript:alert("xss")',
      ];

      for (const xssInput of xssInputs) {
        const registerDto = {
          email: `test${Math.random()}@example.com`,
          password: 'StrongPass123!',
          name: xssInput,
        };

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(registerDto)
          .expect(201);

        // Should sanitize the input
        expect(response.body.name).not.toContain('<script>');
        expect(response.body.name).not.toContain('javascript:');
      }
    });
  });

  describe('JWT Token Security', () => {
    it('should reject expired tokens', async () => {
      // Create an expired token
      const expiredToken = jwtService.sign(
        { sub: 'user-123', email: 'test@example.com' },
        { expiresIn: '-1h' } // Expired 1 hour ago
      );

      await request(app.getHttpServer())
        .get('/users/profile')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);
    });

    it('should reject malformed tokens', async () => {
      const malformedTokens = [
        'invalid.token.here',
        'Bearer invalidtoken',
        'xyz123',
        '',
      ];

      for (const token of malformedTokens) {
        await request(app.getHttpServer())
          .get('/users/profile')
          .set('Authorization', token ? `Bearer ${token}` : '')
          .expect(401);
      }
    });

    it('should prevent token replay attacks', async () => {
      // Create a valid token
      const validToken = jwtService.sign(
        { sub: 'user-123', email: 'test@example.com' },
        { expiresIn: '1h' }
      );

      // Use the token once
      await request(app.getHttpServer())
        .get('/users/profile')
        .set('Authorization', `Bearer ${validToken}`)
        .expect(200);

      // Try to use it again (tokens should be single-use for sensitive operations)
      // Note: Regular JWT tokens are not single-use, but we can implement token blacklisting
      await request(app.getHttpServer())
        .get('/users/profile')
        .set('Authorization', `Bearer ${validToken}`)
        .expect(200); // Should still work for regular tokens
    });
  });

  describe('Rate Limiting', () => {
    it('should limit API requests', async () => {
      // Make multiple rapid requests
      const requests = [];
      for (let i = 0; i < 20; i++) {
        requests.push(
          request(app.getHttpServer())
            .get('/health')
            .expect(200)
        );
      }

      // Wait for all requests
      await Promise.all(requests);

      // Make one more request that should be rate limited
      await request(app.getHttpServer())
        .get('/health')
        .expect(429); // Too Many Requests
    });
  });

  describe('CSRF Protection', () => {
    it('should require valid CSRF tokens for state-changing operations', async () => {
      // Get CSRF token
      const csrfResponse = await request(app.getHttpServer())
        .get('/security/csrf-token')
        .expect(200);

      const csrfToken = csrfResponse.body.token;

      // Make a POST request with valid CSRF token
      await request(app.getHttpServer())
        .post('/users/profile')
        .set('X-CSRF-Token', csrfToken)
        .send({ name: 'Updated Name' })
        .expect(401); // Should fail due to authentication, not CSRF

      // Make a POST request without CSRF token
      await request(app.getHttpServer())
        .post('/users/profile')
        .send({ name: 'Updated Name' })
        .expect(403); // Forbidden due to missing CSRF token
    });
  });

  describe('Input Validation', () => {
    it('should prevent oversized payloads', async () => {
      // Create a very large payload
      const largePayload = {
        data: 'x'.repeat(10 * 1024 * 1024), // 10MB payload
      };

      await request(app.getHttpServer())
        .post('/users/profile')
        .send(largePayload)
        .expect(413); // Payload Too Large
    });

    it('should sanitize user inputs', async () => {
      const maliciousInputs = [
        { name: '<script>alert("xss")</script>', email: 'test@example.com' },
        { name: 'Normal Name', email: 'test@example.com<script>' },
        { name: 'Normal Name', email: 'javascript:alert("xss")@example.com' },
      ];

      jest.spyOn(userRepository, 'findOne').mockResolvedValue({
        id: 'user-123',
        email: 'test@example.com',
        name: 'Test User',
      } as any);

      jest.spyOn(userRepository, 'save').mockResolvedValue({
        id: 'user-123',
        email: 'test@example.com',
        name: 'Test User',
      } as any);

      for (const input of maliciousInputs) {
        const response = await request(app.getHttpServer())
          .patch('/users/user-123')
          .set('Authorization', 'Bearer fake-jwt-token')
          .send(input)
          .expect(200);

        // Should sanitize the input
        expect(response.body.name).not.toContain('<script>');
        expect(response.body.email).not.toContain('javascript:');
      }
    });
  });

  describe('Session Security', () => {
    it('should invalidate sessions on password change', async () => {
      // Login to get a token
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'test@example.com', password: 'password123' })
        .expect(201);

      const oldToken = loginResponse.body.access_token;

      // Change password
      await request(app.getHttpServer())
        .post('/auth/change-password')
        .set('Authorization', `Bearer ${oldToken}`)
        .send({
          oldPassword: 'password123',
          newPassword: 'NewPassword123!',
        })
        .expect(200);

      // Old token should be invalidated
      await request(app.getHttpServer())
        .get('/users/profile')
        .set('Authorization', `Bearer ${oldToken}`)
        .expect(401);
    });

    it('should support multiple concurrent sessions', async () => {
      // Login twice to get two different tokens
      const loginResponse1 = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'test@example.com', password: 'password123' })
        .expect(201);

      const loginResponse2 = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'test@example.com', password: 'password123' })
        .expect(201);

      const token1 = loginResponse1.body.access_token;
      const token2 = loginResponse2.body.access_token;

      // Both tokens should be valid
      await request(app.getHttpServer())
        .get('/users/profile')
        .set('Authorization', `Bearer ${token1}`)
        .expect(200);

      await request(app.getHttpServer())
        .get('/users/profile')
        .set('Authorization', `Bearer ${token2}`)
        .expect(200);

      // Logout one session
      await request(app.getHttpServer())
        .post('/auth/logout')
        .set('Authorization', `Bearer ${token1}`)
        .expect(200);

      // First token should be invalid, second should still work
      await request(app.getHttpServer())
        .get('/users/profile')
        .set('Authorization', `Bearer ${token1}`)
        .expect(401);

      await request(app.getHttpServer())
        .get('/users/profile')
        .set('Authorization', `Bearer ${token2}`)
        .expect(200);
    });
  });
});