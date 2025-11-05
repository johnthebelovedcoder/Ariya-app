import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { User, UserRole } from '../database/entities/user.entity';
import { VerificationToken, TokenType } from './entities/verification-token.entity';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { VerifyEmailDto, ResendVerificationDto } from './dto/email-verification.dto';
import { SocialLoginDto } from './dto/social-login.dto';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(VerificationToken)
    private verificationTokenRepository: Repository<VerificationToken>,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    const { email, password, name, role } = registerDto;

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create new user
    const user = new User();
    user.email = email;
    user.password = hashedPassword;
    user.name = name;
    user.role = role || UserRole.PLANNER;
    user.isVerified = false; // User needs to verify email
    user.tokenVersion = 0;

    const savedUser = await this.userRepository.save(user);

    // Generate tokens
    const accessToken = this.generateAccessToken(savedUser);
    const refreshToken = this.generateRefreshToken(savedUser);

    return { user: savedUser, accessToken, refreshToken };
  }

  async login(loginDto: LoginDto): Promise<{ user: User; accessToken: string; refreshToken: string } | null> {
    const { email, password } = loginDto;

    // Find user by email
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check if account is suspended
    if (user.isSuspended) {
      throw new Error('Account is suspended');
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      // Increment failed login attempts
      user.failedLoginAttempts += 1;
      
      // Lock account after 5 failed attempts
      if (user.failedLoginAttempts >= 5) {
        user.lockoutUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
      }
      
      await this.userRepository.save(user);
      throw new Error('Invalid credentials');
    }

    // Reset failed login attempts on successful login
    if (user.failedLoginAttempts > 0) {
      user.failedLoginAttempts = 0;
      user.lockoutUntil = null;
    }

    // Update last login
    user.lastLoginAt = new Date();
    await this.userRepository.save(user);

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    return { user, accessToken, refreshToken };
  }

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (user && await bcrypt.compare(pass, user.password)) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  generateAccessToken(user: User): string {
    const payload = { email: user.email, sub: user.id, role: user.role, tokenVersion: user.tokenVersion };
    return this.jwtService.sign(payload, { expiresIn: '15m' });
  }

  generateRefreshToken(user: User): string {
    const payload = { email: user.email, sub: user.id, tokenVersion: user.tokenVersion };
    return this.jwtService.sign(payload, { expiresIn: '7d' });
  }

  async validateToken(token: string): Promise<any> {
    try {
      const decoded = this.jwtService.verify(token);
      const user = await this.userRepository.findOne({ 
        where: { 
          id: decoded.sub,
          tokenVersion: decoded.tokenVersion 
        } 
      });
      
      if (!user || user.isSuspended) {
        return null;
      }
      
      return user;
    } catch (error) {
      return null;
    }
  }

  // Email verification methods
  async generateVerificationToken(userId: string): Promise<string> {
    // Remove any existing unexpired verification tokens for this user
    await this.verificationTokenRepository.delete({
      userId,
      type: TokenType.EMAIL_VERIFICATION,
      expiresAt: MoreThan(new Date()), // Only delete unexpired tokens
    });

    // Create new verification token
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // Token expires in 24 hours

    const verificationToken = new VerificationToken();
    verificationToken.token = token;
    verificationToken.userId = userId;
    verificationToken.type = TokenType.EMAIL_VERIFICATION;
    verificationToken.expiresAt = expiresAt;

    await this.verificationTokenRepository.save(verificationToken);
    return token;
  }

  async verifyEmail(verifyEmailDto: VerifyEmailDto): Promise<{ message: string; user: User }> {
    const { token } = verifyEmailDto;

    // Find the verification token
    const verificationToken = await this.verificationTokenRepository.findOne({
      where: {
        token,
        type: TokenType.EMAIL_VERIFICATION,
        used: false,
        expiresAt: MoreThan(new Date()),
      },
    });

    if (!verificationToken) {
      throw new Error('Invalid or expired verification token');
    }

    // Find the user
    const user = await this.userRepository.findOne({ where: { id: verificationToken.userId } });
    if (!user) {
      throw new Error('User not found');
    }

    // Mark the token as used
    verificationToken.used = true;
    verificationToken.usedAt = new Date();
    await this.verificationTokenRepository.save(verificationToken);

    // Update user's verification status
    user.isVerified = true;
    await this.userRepository.save(user);

    return { message: 'Email verified successfully', user };
  }

  async resendVerificationEmail(resendVerificationDto: ResendVerificationDto): Promise<{ message: string }> {
    const { email } = resendVerificationDto;

    // Find the user
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new Error('User not found');
    }

    if (user.isVerified) {
      throw new Error('Email is already verified');
    }

    // Generate a new verification token
    const token = await this.generateVerificationToken(user.id);

    // In a real application, you would send an email with the verification token
    // For now, we'll just return a success message
    // await this.emailService.sendVerificationEmail(email, token);

    return { message: 'Verification email sent successfully' };
  }

  // Password reset methods
  async generatePasswordResetToken(email: string): Promise<string> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new Error('User not found');
    }

    // Remove any existing unexpired password reset tokens for this user
    await this.verificationTokenRepository.delete({
      userId: user.id,
      type: TokenType.PASSWORD_RESET,
      expiresAt: MoreThan(new Date()),
    });

    // Create new password reset token
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // Token expires in 1 hour

    const verificationToken = new VerificationToken();
    verificationToken.token = token;
    verificationToken.userId = user.id;
    verificationToken.type = TokenType.PASSWORD_RESET;
    verificationToken.expiresAt = expiresAt;

    await this.verificationTokenRepository.save(verificationToken);
    return token;
  }

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    // Find the password reset token
    const verificationToken = await this.verificationTokenRepository.findOne({
      where: {
        token,
        type: TokenType.PASSWORD_RESET,
        used: false,
        expiresAt: MoreThan(new Date()),
      },
    });

    if (!verificationToken) {
      throw new Error('Invalid or expired password reset token');
    }

    // Find the user
    const user = await this.userRepository.findOne({ where: { id: verificationToken.userId } });
    if (!user) {
      throw new Error('User not found');
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update the user's password
    user.password = hashedPassword;
    user.passwordChangedAt = new Date();
    user.tokenVersion = user.tokenVersion + 1; // Invalidate existing tokens
    await this.userRepository.save(user);

    // Mark the token as used
    verificationToken.used = true;
    verificationToken.usedAt = new Date();
    await this.verificationTokenRepository.save(verificationToken);

    return { message: 'Password reset successfully' };
  }

  // Social login method
  async socialLogin(socialLoginDto: SocialLoginDto): Promise<any> {
    let socialUser: any;

    if (socialLoginDto.provider === 'google') {
      socialUser = await this.verifyGoogleToken(socialLoginDto.accessToken);
    } else if (socialLoginDto.provider === 'facebook') {
      socialUser = await this.verifyFacebookToken(socialLoginDto.accessToken);
    }

    if (!socialUser) {
      throw new Error('Invalid social token');
    }

    // Check if user already exists with this email
    let user = await this.userRepository.findOne({ where: { email: socialUser.email } });

    if (!user) {
      // Create new user if not exists
      user = new User();
      user.email = socialUser.email;
      user.name = socialUser.name || socialUser.firstName + ' ' + socialUser.lastName;
      user.isVerified = true; // Social login users are considered verified
      user.isActive = true;
      // Default role based on user type from DTO
      user.role = socialLoginDto.userType === 'vendor' ? UserRole.VENDOR : UserRole.PLANNER;
      
      // Set a random password since they'll login via social
      user.password = Math.random().toString(36).slice(-8);

      user = await this.userRepository.save(user);
    } else {
      // Update last login time
      await this.userRepository.update(user.id, {
        lastLoginAt: new Date()
      });
    }

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    return {
      userId: user.id,
      email: user.email,
      firstName: user.name.split(' ')[0],
      lastName: user.name.split(' ').slice(1).join(' ') || '',
      userType: user.role.toLowerCase(),
      token: accessToken,
      refreshToken: refreshToken,
      isNewUser: !user.lastLoginAt, // If no previous login, it's a new user
      profilePicture: socialUser.picture || null
    };
  }

  private async verifyGoogleToken(accessToken: string): Promise<any> {
    // In a real application, we would call Google's API to verify the token
    // For this implementation, we'll mock the response
    try {
      // This is where you would make an HTTP request to Google's API
      // const response = await axios.get(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${accessToken}`);
      // return {
      //   id: response.data.sub,
      //   email: response.data.email,
      //   name: response.data.name,
      //   picture: response.data.picture
      // };
      
      // Mock implementation
      return {
        id: 'mock-google-id',
        email: 'mock@example.com',
        name: 'Mock User',
        picture: 'https://example.com/picture.jpg'
      };
    } catch (error) {
      return null;
    }
  }

  private async verifyFacebookToken(accessToken: string): Promise<any> {
    // In a real application, we would call Facebook's API to verify the token
    // For this implementation, we'll mock the response
    try {
      // This is where you would make an HTTP request to Facebook's API
      // const response = await axios.get(`https://graph.facebook.com/me?fields=id,email,first_name,last_name,picture&access_token=${accessToken}`);
      // return {
      //   id: response.data.id,
      //   email: response.data.email,
      //   name: response.data.first_name + ' ' + response.data.last_name,
      //   picture: response.data.picture.data.url
      // };
      
      // Mock implementation
      return {
        id: 'mock-facebook-id',
        email: 'mock@example.com',
        name: 'Mock User',
        picture: 'https://example.com/picture.jpg'
      };
    } catch (error) {
      return null;
    }
  }
}