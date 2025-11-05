import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class SecurityMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Add security headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    
    // Sanitize input parameters (basic implementation)
    req.sanitizeParams = (param: string) => {
      if (!req.params || !req.params[param]) return null;
      return this.sanitizeInput(req.params[param]);
    };
    
    req.sanitizeQuery = (param: string) => {
      if (!req.query || !req.query[param]) return null;
      return this.sanitizeInput(req.query[param] as string);
    };
    
    req.sanitizeBody = (param: string) => {
      if (!req.body || !req.body[param]) return null;
      return this.sanitizeInput(req.body[param]);
    };
    
    next();
  }

  private sanitizeInput(input: any): string {
    if (typeof input !== 'string') {
      input = String(input);
    }
    
    // Basic sanitization to prevent simple XSS
    return input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }
}

// Extend express request interface to include sanitize methods
declare global {
  namespace Express {
    interface Request {
      sanitizeParams: (param: string) => string | null;
      sanitizeQuery: (param: string) => string | null;
      sanitizeBody: (param: string) => string | null;
    }
  }
}