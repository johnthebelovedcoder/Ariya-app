import { Injectable, NestInterceptor, ExecutionContext, BadRequestException, CallHandler } from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

// Simple in-memory store for rate limiting (in production, use Redis)
const memoryStorage = new Map<string, { count: number; resetTime: number }>();

@Injectable()
export class RateLimitInterceptor implements NestInterceptor {
  private readonly windowMs: number; // Window in milliseconds
  private readonly max: number; // Max requests per window

  constructor(windowMs: number = 900000, max: number = 5) { // 15 min, 5 requests for auth endpoints
    this.windowMs = windowMs;
    this.max = max;
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    // Get client IP
    const clientIP = request.ip || 
                    request.headers['x-forwarded-for']?.split(',')[0] || 
                    request.headers['x-real-ip'] || 
                    request.headers['cf-connecting-ip'] || // Cloudflare
                    request.connection.remoteAddress ||
                    'unknown';

    // Create a key for this IP and endpoint
    const key = `${clientIP}:${request.url}`;
    
    const now = Date.now();
    const windowStart = now - this.windowMs;
    
    // Get or initialize the record for this key
    let record = memoryStorage.get(key);
    if (!record || record.resetTime < now) {
      // Reset the record
      record = { count: 0, resetTime: now + this.windowMs };
      memoryStorage.set(key, record);
    }
    
    // Increment the count
    record.count++;
    
    // Calculate remaining requests
    const remaining = Math.max(0, this.max - record.count);
    
    // Set rate limit headers
    response.setHeader('X-RateLimit-Limit', this.max);
    response.setHeader('X-RateLimit-Remaining', remaining);
    response.setHeader('X-RateLimit-Reset', new Date(record.resetTime).toUTCString());
    
    // Check if limit is exceeded
    if (record.count > this.max) {
      response.setHeader('Retry-After', Math.ceil(this.windowMs / 1000));
      throw new BadRequestException({
        message: 'Too many requests, please try again later',
        error: 'Rate Limit Exceeded',
        statusCode: 429,
        retryAfter: Math.ceil(this.windowMs / 1000)
      });
    }
    
    // Update the record
    memoryStorage.set(key, record);
    
    return next.handle().pipe(
      catchError(error => {
        return throwError(() => error);
      })
    );
  }
}