import { Controller, Get, Post, Body, Put, Delete, Param, Query, UseGuards, Req } from '@nestjs/common';
import { UserService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateUserAvatarDto } from './dto/update-user-avatar.dto';
import { UpdateUserPreferencesDto } from './dto/update-user-preferences.dto';
import { UpdateUserProfileDto } from './dto/enhanced-user.dto';
import { Request } from 'express';
import { User as UserType } from '../database/entities/user.entity';
import { UserRole } from '../database/entities/user.entity';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Users')
@Controller('api/v1/users')
export class UsersController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all users (Admin only)' })
  @ApiResponse({ status: 200, description: 'Return all users.' })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10
  ) {
    return await this.userService.findWithPagination(+page, +limit);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new user (Admin only)' })
  @ApiResponse({ status: 201, description: 'User created successfully.' })
  async create(@Body() createUserDto: any) {
    // In a real implementation, you'd have a proper DTO and validation
    // For now, returning a placeholder
    return { message: 'User creation endpoint - implementation pending' };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get a specific user' })
  @ApiResponse({ status: 200, description: 'Return user details.' })
  async findOne(@Param('id') id: string, @Req() req: Request) {
    const currentUser = req.user as UserType;
    
    // Users can see their own profile, admins can see any profile
    if (currentUser.role !== UserRole.ADMIN && currentUser.id !== id) {
      throw new Error('You do not have permission to view this user');
    }
    
    return await this.userService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a specific user' })
  @ApiResponse({ status: 200, description: 'User updated successfully.' })
  async update(
    @Param('id') id: string, 
    @Body() updateUserDto: UpdateUserDto, 
    @Req() req: Request
  ) {
    const currentUser = req.user as UserType;
    return await this.userService.update(id, updateUserDto, currentUser);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a specific user' })
  @ApiResponse({ status: 200, description: 'User deleted successfully.' })
  async remove(@Param('id') id: string, @Req() req: Request) {
    const currentUser = req.user as UserType;
    await this.userService.remove(id, currentUser);
    return { message: 'User deleted successfully' };
  }

  @Put(':id/avatar')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user avatar' })
  @ApiResponse({ status: 200, description: 'Avatar updated successfully.' })
  async updateAvatar(
    @Param('id') id: string,
    @Body() updateAvatarDto: UpdateUserAvatarDto,
    @Req() req: Request
  ) {
    const currentUser = req.user as UserType;
    return await this.userService.updateAvatar(id, updateAvatarDto.avatarUrl, currentUser);
  }

  @Get(':id/notifications')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user notifications' })
  @ApiResponse({ status: 200, description: 'Return user notifications.' })
  async getNotifications(@Param('id') id: string, @Req() req: Request) {
    const currentUser = req.user as UserType;
    
    // Users can see their own notifications, admins can see any
    if (currentUser.role !== UserRole.ADMIN && currentUser.id !== id) {
      throw new Error('You do not have permission to view these notifications');
    }
    
    return await this.userService.getNotifications(id);
  }

  @Get(':id/events')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get events for a specific user' })
  @ApiResponse({ status: 200, description: 'Return events for the user.' })
  async getUserEvents(@Param('id') id: string, @Req() req: Request) {
    const currentUser = req.user as UserType;
    
    // Users can see their own events, admins can see any
    if (currentUser.role !== UserRole.ADMIN && currentUser.id !== id) {
      throw new Error('You do not have permission to view these events');
    }
    
    return await this.userService.getEventsForUser(id);
  }

  @Get('preferences')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user preferences' })
  @ApiResponse({ status: 200, description: 'Return user preferences.' })
  async getPreferences(@Req() req: Request) {
    const currentUser = req.user as UserType;
    return await this.userService.getPreferences(currentUser.id);
  }

  @Put('preferences')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user preferences' })
  @ApiResponse({ status: 200, description: 'Preferences updated successfully.' })
  async updatePreferences(
    @Body() updatePreferencesDto: UpdateUserPreferencesDto,
    @Req() req: Request
  ) {
    const currentUser = req.user as UserType;
    return await this.userService.updatePreferences(currentUser.id, updatePreferencesDto, currentUser);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Return current user profile.' })
  async getCurrentProfile(@Req() req: Request) {
    const currentUser = req.user as UserType;
    return await this.userService.getCurrentUserProfile(currentUser.id);
  }

  @Put('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully.' })
  async updateCurrentProfile(
    @Body() updateProfileDto: UpdateUserProfileDto,
    @Req() req: Request
  ) {
    const currentUser = req.user as UserType;
    return await this.userService.updateCurrentUserProfile(currentUser.id, updateProfileDto, currentUser);
  }

  @Put('password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user password' })
  @ApiResponse({ status: 200, description: 'Password updated successfully.' })
  async updatePassword(
    @Body('newPassword') newPassword: string,
    @Req() req: Request
  ) {
    const currentUser = req.user as UserType;
    return await this.userService.updateCurrentUserPassword(currentUser.id, newPassword, currentUser);
  }

  @Delete()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete current user account' })
  @ApiResponse({ status: 200, description: 'Account deleted successfully.' })
  async deleteAccount(@Req() req: Request) {
    const currentUser = req.user as UserType;
    await this.userService.deleteCurrentUserAccount(currentUser.id, currentUser);
    return { message: 'Account deleted successfully' };
  }
}