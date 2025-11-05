import { Controller, Post, Body, UseGuards, Get, Req, Res, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, ForgotPasswordDto, ResetPasswordDto, ChangePasswordDto } from './dto/auth.dto';
import { VerifyEmailDto, ResendVerificationDto } from './dto/email-verification.dto';
import { SocialLoginDto } from './dto/social-login.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Request, Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Authentication')
@Controller('api/v1/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login user' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Login successful',
    schema: {
      example: {
        user: { id: '1', email: 'user@example.com', name: 'User Name' },
        accessToken: 'jwt-token-string',
        refreshToken: 'refresh-token-string'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() loginDto: LoginDto) {
    const result = await this.authService.login(loginDto);
    
    // Set refresh token as httpOnly cookie (optional)
    // res.cookie('refreshToken', result.refreshToken, {
    //   httpOnly: true,
    //   secure: process.env.NODE_ENV === 'production',
    //   maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    // });
    
    return {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    };
  }

  @Post('forgot-password')
  @ApiOperation({ summary: 'Request password reset' })
  @ApiBody({ type: ForgotPasswordDto })
  @ApiResponse({ status: 200, description: 'Password reset instructions sent' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    // In a real application, you would send an email with a reset link
    // For now, we'll just return a success message
    return { message: 'Password reset instructions sent to your email' };
  }

  @Post('reset-password')
  @ApiOperation({ summary: 'Reset password with token' })
  @ApiBody({ type: ResetPasswordDto })
  @ApiResponse({ status: 200, description: 'Password reset successfully' })
  @ApiResponse({ status: 400, description: 'Invalid token or password' })
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    // In a real application, you would verify the token and update the password
    // For now, we'll just return a success message
    return { message: 'Password has been reset successfully' };
  }

  @Post('change-password')
  @ApiOperation({ summary: 'Change user password' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({ type: ChangePasswordDto })
  @ApiResponse({ status: 200, description: 'Password changed successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async changePassword(@Req() req: Request, @Body() changePasswordDto: ChangePasswordDto) {
    // In a real application, you would update the user's password
    // For now, we'll just return a success message
    return { message: 'Password changed successfully' };
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh authentication token' })
  @ApiBody({ schema: { type: 'object', properties: { refreshToken: { type: 'string' } } } })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Token refreshed successfully' })
  @ApiResponse({ status: 400, description: 'Invalid refresh token' })
  async refresh(@Body('refreshToken') refreshToken: string) {
    // In a real application, you would verify the refresh token and generate new tokens
    // For now, we'll just return a new access token
    return { message: 'Token refreshed successfully' };
  }

  @Post('logout')
  @ApiOperation({ summary: 'Logout user' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Logged out successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async logout(@Res({ passthrough: true }) res: Response) {
    // Clear the refresh token cookie if using cookies
    // res.clearCookie('refreshToken');
    return { message: 'Logged out successfully' };
  }

  @Post('social-login')
  @ApiOperation({ summary: 'Authenticate using Google or Facebook OAuth' })
  @ApiBody({ type: SocialLoginDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Social login successful',
    schema: {
      example: {
        userId: '1',
        email: 'user@example.com',
        firstName: 'User',
        lastName: 'Name', 
        userType: 'planner',
        token: 'jwt-token-string',
        refreshToken: 'refresh-token-string',
        isNewUser: true,
        profilePicture: 'https://example.com/pic.jpg'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Invalid provider token' })
  @ApiResponse({ status: 409, description: 'Email conflict' })
  async socialLogin(@Body() socialLoginDto: SocialLoginDto) {
    return await this.authService.socialLogin(socialLoginDto);
  }

  @Post('verify-email')
  @ApiOperation({ summary: 'Verify user email' })
  @ApiBody({ type: VerifyEmailDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Email verified successfully',
    schema: {
      example: {
        message: 'Email verified successfully',
        emailVerified: true
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Invalid token' })
  @ApiResponse({ status: 410, description: 'Token expired' })
  async verifyEmail(@Body() verifyEmailDto: VerifyEmailDto) {
    return await this.authService.verifyEmail(verifyEmailDto);
  }

  @Post('resend-verification')
  @ApiOperation({ summary: 'Resend email verification' })
  @ApiBody({ type: ResendVerificationDto })
  @ApiResponse({ status: 200, description: 'Verification email sent' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async resendVerification(@Body() resendVerificationDto: ResendVerificationDto) {
    return await this.authService.resendVerificationEmail(resendVerificationDto);
  }
}