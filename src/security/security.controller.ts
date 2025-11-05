import { Controller, Get, Post, Body, UseGuards, Req, Res, Headers, Ip } from '@nestjs/common';
import { SecurityService } from './security.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Request, Response } from 'express';
import { UserRole } from '../database/entities/user.entity';

// DTO for 2FA
class EnableTwoFactorDto {
  token: string;
}

// DTO for request signing
class SignedRequestDto {
  payload: any;
  signature: string;
  timestamp: number;
}

@Controller('security')
export class SecurityController {
  constructor(private readonly securityService: SecurityService) {}

  // Endpoint to enable 2FA
  @Get('2fa/generate')
  @UseGuards(JwtAuthGuard)
  async generateTwoFactor(@Req() req: Request) {
    const user = req.user as any; // Assuming user is attached by JWT guard
    return this.securityService.generateTwoFactorSecret(user);
  }

  // Endpoint to verify 2FA token and enable it
  @Post('2fa/enable')
  @UseGuards(JwtAuthGuard)
  async enableTwoFactor(
    @Req() req: Request, 
    @Body() enableDto: EnableTwoFactorDto
  ) {
    const user = req.user as any;
    
    // In a real implementation, you'd fetch the user's 2FA secret from the database
    // For now, we'll generate a temporary secret to demonstrate the flow
    const { secret } = this.securityService.generateTwoFactorSecret(user);
    
    const isValid = this.securityService.verifyTwoFactorToken(enableDto.token, secret);
    
    if (!isValid) {
      throw new Error('Invalid 2FA token');
    }
    
    // In a real implementation, you'd save the secret to the user record
    return { success: true, message: '2FA enabled successfully' };
  }

  // Endpoint to verify 2FA for sensitive operations
  @Post('2fa/verify')
  @UseGuards(JwtAuthGuard)
  async verifyTwoFactor(
    @Req() req: Request,
    @Body() verifyDto: EnableTwoFactorDto
  ) {
    const user = req.user as any;
    
    // In a real implementation, you'd fetch the user's stored 2FA secret
    // For now, we'll generate a temporary secret to demonstrate the flow
    const { secret } = this.securityService.generateTwoFactorSecret(user);
    
    const isValid = this.securityService.verifyTwoFactorToken(verifyDto.token, secret);
    
    return { isValid };
  }

  // Admin endpoint that requires IP whitelisting
  @Get('admin/access')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminAccess(@Ip() clientIp: string) {
    // IP whitelist - in production this would come from config
    const ipWhitelist = ['127.0.0.1', '::1', '192.168.1.0/24']; // Example IPs
    
    const isAllowed = this.securityService.validateIpAgainstWhitelist(clientIp, ipWhitelist);
    
    if (!isAllowed) {
      throw new Error(`Access denied from IP: ${clientIp}`);
    }
    
    return { 
      message: 'Admin access granted', 
      clientIp, 
      allowed: true 
    };
  }

  // Endpoint that requires request signing
  @Post('signed-request')
  @UseGuards(JwtAuthGuard)
  async handleSignedRequest(
    @Req() req: Request,
    @Body() signedRequestDto: SignedRequestDto,
    @Headers('x-signature') signature: string,
    @Headers('x-timestamp') timestamp: string
  ) {
    if (!signature || !timestamp) {
      throw new Error('Request signing required: x-signature and x-timestamp headers missing');
    }

    const timestampNum = parseInt(timestamp);
    if (isNaN(timestampNum)) {
      throw new Error('Invalid timestamp header');
    }

    // In a real implementation, you'd have the user's secret key stored
    // For demo, we'll use a placeholder secret
    const userSecret = process.env.USER_SECRET_KEY || 'default-secret-key';
    
    const isValid = this.securityService.verifyRequestSignature(
      signedRequestDto.payload,
      signature,
      userSecret,
      timestampNum
    );

    if (!isValid) {
      throw new Error('Invalid request signature');
    }

    return { 
      success: true, 
      message: 'Signed request validated' 
    };
  }

  // CSRF token endpoint
  @Get('csrf-token')
  @UseGuards(JwtAuthGuard)
  async getCsrfToken(@Req() req: Request) {
    const user = req.user as any;
    
    // In a real implementation, you'd have a secret key
    const secret = process.env.CSRF_SECRET || 'default-csrf-secret';
    const token = this.securityService.generateCsrfToken(user.id, secret);
    
    // In a real implementation, you'd store this token server-side
    return { token };
  }

  // Sanitization endpoint
  @Post('sanitize')
  @UseGuards(JwtAuthGuard)
  async sanitizeInput(@Body('input') input: string) {
    const sanitized = this.securityService.sanitizeInput(input);
    return { original: input, sanitized };
  }

  // Security configuration endpoint
  @Get('config')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async getSecurityConfig() {
    return {
      features: {
        twoFactorAuth: true,
        ipWhitelisting: true,
        requestSigning: true,
        csrfProtection: true,
        inputSanitization: true,
        rateLimiting: true
      },
      timestamp: new Date()
    };
  }
}