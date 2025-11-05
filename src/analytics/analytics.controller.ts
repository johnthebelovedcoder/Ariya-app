import { Controller, Get, Post, Body, Query, UseGuards, Req, Param } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Request } from 'express';
import { UserRole } from '../database/entities/user.entity';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @UseGuards(JwtAuthGuard)
  async getDashboardAnalytics(
    @Req() req: Request,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const userId = req.user?.id;
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    
    return await this.analyticsService.getDashboardAnalytics(userId, start, end);
  }

  @Get('user-growth')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async getUserGrowthAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    
    return await this.analyticsService.getUserGrowthAnalytics(start, end);
  }

  @Get('event-trends')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async getEventTrendsAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    
    return await this.analyticsService.getEventTrendsAnalytics(start, end);
  }

  @Get('vendor-performance')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async getVendorPerformanceAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    
    return await this.analyticsService.getVendorPerformanceAnalytics(start, end);
  }

  @Get('financial')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async getFinancialAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    
    return await this.analyticsService.getFinancialAnalytics(start, end);
  }

  @Get('bookings')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async getBookingAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    
    return await this.analyticsService.getBookingAnalytics(start, end);
  }

  @Get('comprehensive-report')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async getComprehensiveAnalyticsReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    
    return await this.analyticsService.getComprehensiveAnalyticsReport(start, end);
  }

  @Get('export/:type')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async exportAnalyticsData(
    @Param('type') type: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    
    // Validate type parameter
    const validTypes = ['users', 'events', 'vendors', 'bookings', 'payments'];
    if (!validTypes.includes(type)) {
      throw new Error(`Invalid export type. Valid types: ${validTypes.join(', ')}`);
    }
    
    return await this.analyticsService.exportAnalyticsData(type as any, start, end);
  }

  // Additional analytics endpoints for specific data
  @Get('platform-summary')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async getPlatformSummary() {
    // Get overall platform summary
    const totalUsers = await this.analyticsService['userRepository'].count();
    const totalEvents = await this.analyticsService['eventRepository'].count();
    const totalVendors = await this.analyticsService['vendorRepository'].count();
    const totalBookings = await this.analyticsService['bookingRepository'].count();
    
    return {
      totalUsers,
      totalEvents,
      totalVendors,
      totalBookings,
      timestamp: new Date()
    };
  }
}