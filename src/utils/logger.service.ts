import { Injectable, Logger as NestLogger, Scope } from '@nestjs/common';
import * as winston from 'winston';

@Injectable({ scope: Scope.TRANSIENT })
export class LoggerService extends NestLogger {
  private logger: winston.Logger;

  constructor() {
    super();
    
    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL || 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      defaultMeta: { service: 'ariya-backend' },
      transports: [
        new winston.transports.File({ 
          filename: 'logs/error.log', 
          level: 'error',
          maxsize: 5242880, // 5MB
          maxFiles: 5
        }),
        new winston.transports.File({ 
          filename: 'logs/combined.log',
          maxsize: 5242880, // 5MB
          maxFiles: 5
        }),
      ],
    });

    // Add console transport in development
    if (process.env.NODE_ENV !== 'production') {
      this.logger.add(new winston.transports.Console({
        format: winston.format.combine(
          winston.format.colorize(),
          winston.format.simple()
        ),
      }));
    }
  }

  log(message: string, context?: string) {
    super.log(message, context);
    this.logger.info(message, { context });
  }

  error(message: string, trace?: string, context?: string) {
    super.error(message, trace, context);
    this.logger.error(message, { context, trace });
  }

  warn(message: string, context?: string) {
    super.warn(message, context);
    this.logger.warn(message, { context });
  }

  debug(message: string, context?: string) {
    if (process.env.NODE_ENV === 'development') {
      super.debug(message, context);
      this.logger.debug(message, { context });
    }
  }

  verbose(message: string, context?: string) {
    super.verbose(message, context);
    this.logger.verbose(message, { context });
  }

  // Specialized logging methods
  auth(message: string, userId?: string) {
    this.logger.info(message, { context: 'AUTH', userId });
  }

  security(message: string, ip?: string, endpoint?: string) {
    this.logger.warn(message, { context: 'SECURITY', ip, endpoint });
  }

  performance(message: string, duration: number, details?: any) {
    this.logger.info(message, { context: 'PERFORMANCE', duration, ...details });
  }

  audit(message: string, userId: string, action: string, resource?: string) {
    this.logger.info(message, { 
      context: 'AUDIT', 
      userId, 
      action, 
      resource,
      timestamp: new Date().toISOString()
    });
  }
}