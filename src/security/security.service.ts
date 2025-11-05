import { Injectable } from '@nestjs/common';
import { authenticator } from 'otplib';
import { User } from '../database/entities/user.entity';

@Injectable()
export class SecurityService {
  // Generate a 2FA secret for a user
  generateTwoFactorSecret(user: User): { secret: string, otpauthUrl: string } {
    const secret = authenticator.generateSecret();
    const issuer = 'Ariya';
    const otpauthUrl = authenticator.keyuri(user.email, issuer, secret);
    
    return {
      secret,
      otpauthUrl
    };
  }

  // Verify a 2FA token
  verifyTwoFactorToken(token: string, secret: string): boolean {
    try {
      return authenticator.verify({
        token,
        secret
      });
    } catch (error) {
      return false;
    }
  }

  // Validate IP address against whitelist (for admin access)
  validateIpAgainstWhitelist(ip: string, whitelist: string[]): boolean {
    // Check if IP is in the whitelist
    // This could check exact IPs, ranges, or CIDR blocks
    return whitelist.some(allowedIp => {
      if (allowedIp.includes('/')) {
        // This is a CIDR notation - simplified check
        return this.isIpInCidrRange(ip, allowedIp);
      } else if (allowedIp.includes('*')) {
        // Wildcard IP matching
        const pattern = new RegExp(`^${allowedIp.replace(/\*/g, '.*')}$`);
        return pattern.test(ip);
      } else {
        // Exact IP match
        return ip === allowedIp;
      }
    });
  }

  // Helper function to check if IP is in CIDR range
  private isIpInCidrRange(ip: string, cidr: string): boolean {
    // Simplified version - in production you'd want a more robust implementation
    const [range, prefixLength] = cidr.split('/');
    const prefix = parseInt(prefixLength);
    
    if (isNaN(prefix) || prefix < 0 || prefix > 32) {
      return false;
    }

    // Convert IP and range to numbers for comparison
    const ipNum = this.ipToNumber(ip);
    const rangeNum = this.ipToNumber(range);
    const mask = ~((1 << (32 - prefix)) - 1);
    
    return (ipNum & mask) === (rangeNum & mask);
  }

  // Convert IP to number
  private ipToNumber(ip: string): number {
    return ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet), 0) >>> 0;
  }

  // Generate request signature for sensitive operations
  generateRequestSignature(payload: any, secret: string, timestamp: number): string {
    // In a real implementation, this would create a signature using:
    // 1. The request payload
    // 2. A timestamp
    // 3. A secret key
    // 4. A secure hash algorithm (like HMAC-SHA256)
    
    // For demonstration, we'll use a simple approach
    // In production, use proper HMAC signing
    const data = JSON.stringify(payload) + timestamp;
    const crypto = require('crypto');
    return crypto
      .createHmac('sha256', secret)
      .update(data)
      .digest('hex');
  }

  // Verify request signature
  verifyRequestSignature(
    payload: any, 
    signature: string, 
    secret: string, 
    timestamp: number, 
    tolerance: number = 300 // 5 minutes tolerance
  ): boolean {
    // Check timestamp is within tolerance
    const now = Math.floor(Date.now() / 1000);
    if (Math.abs(now - timestamp) > tolerance) {
      return false; // Expired request
    }

    // Generate expected signature and compare
    const expectedSignature = this.generateRequestSignature(payload, secret, timestamp);
    return signature === expectedSignature;
  }

  // CSRF token generation and validation
  generateCsrfToken(userId: string, secret: string): string {
    // Generate a CSRF token using user ID and timestamp
    const timestamp = Date.now();
    const data = `${userId}:${timestamp}`;
    const crypto = require('crypto');
    return crypto
      .createHmac('sha256', secret)
      .update(data)
      .digest('hex')
      .substring(0, 32); // Shorter token for usability
  }

  verifyCsrfToken(token: string, userId: string, secret: string, storedToken?: string): boolean {
    if (storedToken && token === storedToken) {
      return true; // Token matches stored value
    }

    // If not in storage, validate based on signature
    // (This would require storing tokens server-side in a real implementation)
    return false;
  }

  // Brute force protection - track failed attempts
  async recordFailedAttempt(identifier: string): Promise<number> {
    // In a real implementation, this would track failed attempts in Redis or memory
    // and return the current count
    // For now, we'll return a mock implementation
    return 1;
  }

  async isBlocked(identifier: string): Promise<boolean> {
    // In a real implementation, check if this identifier is currently blocked
    // For now, return false
    return false;
  }

  // Additional security utilities
  sanitizeInput(input: string): string {
    // Basic input sanitization
    if (typeof input !== 'string') {
      return '';
    }
    
    // Remove potentially dangerous characters
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')  // Remove script tags
      .replace(/javascript:/gi, '')  // Remove javascript: protocols
      .replace(/on\w+="[^"]*"/gi, '')  // Remove event handlers
      .trim();
  }

  // Validate request content type
  isValidContentType(contentType: string, allowedTypes: string[]): boolean {
    return allowedTypes.some(type => contentType.startsWith(type));
  }

  // Rate limiting (simplified)
  async isRateLimited(identifier: string, windowMs: number, maxRequests: number): Promise<boolean> {
    // In a real implementation, this would check against Redis or memory
    // For now, return false
    return false;
  }
}