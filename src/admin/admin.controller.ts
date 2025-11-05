import { Controller, Get, Post, Body, Patch, Param, Query, UseGuards, Req } from '@nestjs/common';
import { AdminService } from './admin.service';
import { 
  AdminUpdateUserDto, 
  AdminUpdateVendorDto, 
  AdminUpdateBookingDto, 
  AdminAnalyticsQueryDto 
} from './dto/admin.dto';
import { 
  CreateModerationLogDto, 
  UpdateModerationLogDto, 
  GetModerationLogsDto,
  CreateTransactionFeeDto,
  UpdateTransactionFeeDto,
  CreateSubscriptionDto,
  UpdateSubscriptionDto,
  CreateUserActivityLogDto,
  GetUserActivityLogsDto,
  AdminDashboardDto
} from './dto/admin-enhanced.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Request } from 'express';
import { UserRole } from '../database/entities/user.entity';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // User management endpoints
  @Get('users')
  async getUsers(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10
  ) {
    return await this.adminService.getUsers(page, limit);
  }

  @Get('users/:id')
  async getUser(@Param('id') id: string) {
    return await this.adminService.getUser(id);
  }

  @Patch('users/:id')
  async updateUser(@Param('id') id: string, @Body() updateUserDto: AdminUpdateUserDto) {
    return await this.adminService.updateUser(id, updateUserDto);
  }

  @Patch('users/:id/suspend')
  async suspendUser(@Param('id') id: string) {
    return await this.adminService.suspendUser(id);
  }

  @Patch('users/:id/activate')
  async activateUser(@Param('id') id: string) {
    return await this.adminService.activateUser(id);
  }

  // Vendor management endpoints
  @Get('vendors')
  async getVendors(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10
  ) {
    return await this.adminService.getVendors(page, limit);
  }

  @Get('vendors/:id')
  async getVendor(@Param('id') id: string) {
    return await this.adminService.getVendor(id);
  }

  @Patch('vendors/:id')
  async updateVendor(@Param('id') id: string, @Body() updateVendorDto: AdminUpdateVendorDto) {
    return await this.adminService.updateVendor(id, updateVendorDto);
  }

  @Patch('vendors/:id/approve')
  async approveVendor(@Param('id') id: string) {
    return await this.adminService.approveVendor(id);
  }

  @Patch('vendors/:id/featured')
  async setFeaturedVendor(@Param('id') id: string, @Query('featured') featured: boolean) {
    return await this.adminService.setFeaturedVendor(id, featured);
  }

  // Booking management endpoints
  @Get('bookings')
  async getBookings(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10
  ) {
    return await this.adminService.getBookings(page, limit);
  }

  @Get('bookings/:id')
  async getBooking(@Param('id') id: string) {
    return await this.adminService.getBooking(id);
  }

  @Patch('bookings/:id')
  async updateBooking(@Param('id') id: string, @Body() updateBookingDto: AdminUpdateBookingDto) {
    return await this.adminService.updateBooking(id, updateBookingDto);
  }

  // Analytics and reporting endpoints
  @Get('analytics')
  async getAnalytics(@Query() query: AdminAnalyticsQueryDto) {
    return await this.adminService.getAnalytics(query);
  }

  @Get('stats')
  async getSystemStats() {
    return await this.adminService.getSystemStats();
  }

  // Content moderation endpoints
  @Post('moderation/logs')
  async createModerationLog(
    @Req() req: Request,
    @Body() createDto: CreateModerationLogDto
  ) {
    const adminId = req.user?.id;
    return await this.adminService.createModerationLog(createDto, adminId);
  }

  @Get('moderation/logs')
  async getModerationLogs(@Query() filterDto: GetModerationLogsDto) {
    return await this.adminService.getModerationLogs(filterDto);
  }

  @Get('moderation/logs/:id')
  async getModerationLog(@Param('id') id: string) {
    return await this.adminService.getModerationLog(id);
  }

  @Patch('moderation/logs/:id')
  async updateModerationLog(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() updateDto: UpdateModerationLogDto
  ) {
    const adminId = req.user?.id;
    return await this.adminService.updateModerationLog(id, updateDto, adminId);
  }

  @Get('moderation/pending-count')
  async getPendingModerationCount() {
    return await this.adminService.getPendingModerationCount();
  }

  // Transaction fee management endpoints
  @Post('fees')
  async createTransactionFee(@Body() createDto: CreateTransactionFeeDto) {
    return await this.adminService.createTransactionFee(createDto);
  }

  @Get('fees')
  async getTransactionFees(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('userId') userId?: string,
    @Query('vendorId') vendorId?: string,
    @Query('type') type?: string
  ) {
    return await this.adminService.getTransactionFees(page, limit, userId, vendorId, type);
  }

  @Get('fees/:id')
  async getTransactionFee(@Param('id') id: string) {
    return await this.adminService.getTransactionFee(id);
  }

  @Patch('fees/:id')
  async updateTransactionFee(
    @Param('id') id: string,
    @Body() updateDto: UpdateTransactionFeeDto
  ) {
    return await this.adminService.updateTransactionFee(id, updateDto);
  }

  @Get('fees/outstanding')
  async getOutstandingFees(
    @Query('userId') userId?: string,
    @Query('vendorId') vendorId?: string
  ) {
    return await this.adminService.getOutstandingFees(userId, vendorId);
  }

  // Subscription management endpoints
  @Post('subscriptions')
  async createSubscription(@Body() createDto: CreateSubscriptionDto) {
    return await this.adminService.createSubscription(createDto);
  }

  @Get('subscriptions')
  async getSubscriptions(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('userId') userId?: string,
    @Query('status') status?: string
  ) {
    return await this.adminService.getSubscriptions(page, limit, userId, status);
  }

  @Get('subscriptions/:id')
  async getSubscription(@Param('id') id: string) {
    return await this.adminService.getSubscription(id);
  }

  @Patch('subscriptions/:id')
  async updateSubscription(
    @Param('id') id: string,
    @Body() updateDto: UpdateSubscriptionDto
  ) {
    return await this.adminService.updateSubscription(id, updateDto);
  }

  @Get('users/:userId/subscription')
  async getUserActiveSubscription(@Param('userId') userId: string) {
    return await this.adminService.getUserActiveSubscription(userId);
  }

  // User activity logging endpoints
  @Post('activity/logs')
  async logActivity(
    @Req() req: Request,
    @Body() createDto: CreateUserActivityLogDto
  ) {
    const userId = req.user?.id;
    return await this.adminService.logActivity(createDto, userId);
  }

  @Get('activity/logs')
  async getUserActivityLogs(@Query() filterDto: GetUserActivityLogsDto) {
    return await this.adminService.getUserActivityLogs(filterDto);
  }

  @Get('activity/logs/:id')
  async getUserActivityLog(@Param('id') id: string) {
    return await this.adminService.getUserActivityLog(id);
  }

  // Admin dashboard endpoints
  @Get('dashboard')
  async getAdminDashboardData(@Query() query: AdminDashboardDto) {
    return await this.adminService.getAdminDashboardData(query);
  }
}