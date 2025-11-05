import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { validateEnv } from './config/environment';
import { corsMiddleware } from './security/guards/cors.config';
import { ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { LoggerService } from './utils/logger.service';

async function bootstrap() {
  try {
    // Validate environment variables
    validateEnv();
    
    const app = await NestFactory.create(AppModule);
    
    // Set up logger
    const logger = new LoggerService();
    app.useLogger(logger);
    
    // Apply rate limiting to prevent abuse
    const apiLimiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // Limit each IP to 100 requests per windowMs
      message: 'Too many requests from this IP, please try again later.',
      standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
      legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    });
    
    app.use('/api/v1/', apiLimiter); // Use the API path as specified in the PRD
    
    // Apply security headers
    app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
          connectSrc: ["'self'", "https://api.stripe.com", "https://api.paystack.co"],
        },
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
      frameguard: {
        action: 'deny',
      },
      xssFilter: true,
      noSniff: true,
      referrerPolicy: {
        policy: 'no-referrer',
      },
    }));
    
    // Apply CORS
    app.use(corsMiddleware);
    
    // Get the reflector for guards
    const reflector = app.get(Reflector);
    
    // Apply global guards with the correct order: JwtAuthGuard → RolesGuard → OwnershipGuard
    app.useGlobalGuards(
      new JwtAuthGuard(), // First authenticate
      new RolesGuard(reflector)    // Then check roles
      // OwnershipGuard is applied at the route level where needed
    );
    
    // Apply global validation pipe
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,        // Strips non-whitelisted properties
      forbidNonWhitelisted: true, // Throws error on non-whitelisted properties
      transform: true,        // Transforms payload to DTO instances
    }));

    // Setup Swagger documentation
    if (process.env.NODE_ENV !== 'production') {
      const config = new DocumentBuilder()
        .setTitle('Ariya Event Planning Platform API')
        .setDescription('The Ariya backend API description for event planning platform')
        .setVersion('1.0')
        .addBearerAuth()
        .build();
      const document = SwaggerModule.createDocument(app, config);
      SwaggerModule.setup('api', app, document);
    }
    
    const port = process.env.PORT || 3000;
    await app.listen(port);
    
    logger.log(`Application is running on: http://localhost:${port}`, 'Bootstrap');
    logger.log(`API base path: http://localhost:${port}/api/v1`, 'Bootstrap');
    
    // Handle graceful shutdown
    process.on('SIGTERM', async () => {
      logger.log('SIGTERM received, shutting down gracefully');
      await app.close();
      process.exit(0);
    });
    
    process.on('SIGINT', async () => {
      logger.log('SIGINT received, shutting down gracefully');
      await app.close();
      process.exit(0);
    });
    
  } catch (error) {
    console.error('Failed to start application:', error);
    process.exit(1);
  }
}
bootstrap();