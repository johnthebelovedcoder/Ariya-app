import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Raw } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { Event } from '../database/entities/event.entity';
import { Vendor } from '../database/entities/vendor.entity';
import { Booking } from '../database/entities/booking.entity';
import { Payment } from '../database/entities/payment.entity';
import { UserAnalytics } from '../database/entities/user-analytics.entity';
import { VendorAnalytics } from '../database/entities/vendor-analytics.entity';
import { BookingStatus } from '../database/entities/booking.entity';
import { PaymentStatus } from '../database/entities/payment.entity';
import { UserRole } from '../database/entities/user.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(UserAnalytics)
    private userAnalyticsRepository: Repository<UserAnalytics>,
    @InjectRepository(VendorAnalytics)
    private vendorAnalyticsRepository: Repository<VendorAnalytics>,
  ) {}

  // Dashboard analytics
  async getDashboardAnalytics(userId: string, startDate?: Date, endDate?: Date): Promise<any> {
    const dateFilter = startDate && endDate ? { createdAt: Between(startDate, endDate) } : {};

    // Basic platform metrics
    const totalUsers = await this.userRepository.count();
    const totalEvents = await this.eventRepository.count();
    const totalVendors = await this.vendorRepository.count();
    const totalBookings = await this.bookingRepository.count();
    
    // Growth metrics
    const newUsers = await this.userRepository.count({
      where: dateFilter
    });
    
    const newEvents = await this.eventRepository.count({
      where: dateFilter
    });
    
    // Payment metrics
    const completedPayments = await this.paymentRepository.count({
      where: { ...dateFilter, status: PaymentStatus.COMPLETED }
    });
    
    const totalRevenueResult = await this.paymentRepository
      .createQueryBuilder('payment')
      .select('SUM(payment.amount)', 'total')
      .where('payment.status = :status', { status: PaymentStatus.COMPLETED })
      .andWhere(dateFilter['createdAt'] ? 'payment.createdAt BETWEEN :start AND :end' : '1=1', 
        dateFilter['createdAt'] ? { start: startDate, end: endDate } : {})
      .getRawOne();
    
    const totalRevenue = parseFloat(totalRevenueResult.total) || 0;

    // Recent activity
    const recentBookings = await this.bookingRepository.find({
      where: dateFilter,
      order: { createdAt: 'DESC' },
      take: 5,
      relations: ['user', 'vendor']
    });

    return {
      platform: {
        totalUsers,
        totalEvents,
        totalVendors,
        totalBookings,
      },
      growth: {
        newUsers,
        newEvents,
      },
      payments: {
        completedPayments,
        totalRevenue,
      },
      recentActivity: recentBookings
    };
  }

  // User analytics
  async getUserGrowthAnalytics(startDate?: Date, endDate?: Date): Promise<any> {
    const dateFilter = startDate && endDate ? { createdAt: Between(startDate, endDate) } : {};

    // Count users by date
    const userGrowth = await this.userRepository
      .createQueryBuilder('user')
      .select('DATE(user.createdAt)', 'date')
      .addSelect('COUNT(user.id)', 'count')
      .where(dateFilter['createdAt'] ? 'user.createdAt BETWEEN :start AND :end' : '1=1',
        dateFilter['createdAt'] ? { start: startDate, end: endDate } : {})
      .groupBy('DATE(user.createdAt)')
      .orderBy('date', 'ASC')
      .getRawMany();

    // User demographics
    const userDemographics = await this.userRepository
      .createQueryBuilder('user')
      .select('user.role', 'role')
      .addSelect('COUNT(user.id)', 'count')
      .groupBy('user.role')
      .getRawMany();

    // Active vs inactive users
    const activeUsers = await this.userRepository.count({ where: { isActive: true } });
    const inactiveUsers = await this.userRepository.count({ where: { isActive: false } });

    return {
      growth: userGrowth,
      demographics: userDemographics,
      activeVsInactive: {
        active: activeUsers,
        inactive: inactiveUsers
      }
    };
  }

  // Event analytics
  async getEventTrendsAnalytics(startDate?: Date, endDate?: Date): Promise<any> {
    const dateFilter = startDate && endDate ? { createdAt: Between(startDate, endDate) } : {};

    // Event types distribution
    const eventTypeDistribution = await this.eventRepository
      .createQueryBuilder('event')
      .select('event.type', 'type')
      .addSelect('COUNT(event.id)', 'count')
      .groupBy('event.type')
      .getRawMany();

    // Events by date
    const eventsByDate = await this.eventRepository
      .createQueryBuilder('event')
      .select('DATE(event.createdAt)', 'date')
      .addSelect('COUNT(event.id)', 'count')
      .where(dateFilter['createdAt'] ? 'event.createdAt BETWEEN :start AND :end' : '1=1',
        dateFilter['createdAt'] ? { start: startDate, end: endDate } : {})
      .groupBy('DATE(event.createdAt)')
      .orderBy('date', 'ASC')
      .getRawMany();

    // Events by location (top locations)
    const topLocations = await this.eventRepository
      .createQueryBuilder('event')
      .select('event.location', 'location')
      .addSelect('COUNT(event.id)', 'count')
      .groupBy('event.location')
      .orderBy('count', 'DESC')
      .limit(10)
      .getRawMany();

    return {
      types: eventTypeDistribution,
      trends: eventsByDate,
      topLocations
    };
  }

  // Vendor analytics
  async getVendorPerformanceAnalytics(startDate?: Date, endDate?: Date): Promise<any> {
    const dateFilter = startDate && endDate ? { createdAt: Between(startDate, endDate) } : {};

    // Top performing vendors by booking count
    const topVendors = await this.vendorRepository
      .createQueryBuilder('vendor')
      .select(['vendor.id', 'vendor.name', 'vendor.bookingCount'])
      .orderBy('vendor.bookingCount', 'DESC')
      .limit(10)
      .getMany();

    // Vendor categories distribution
    const vendorCategories = await this.vendorRepository
      .createQueryBuilder('vendor')
      .select('vendor.category', 'category')
      .addSelect('COUNT(vendor.id)', 'count')
      .groupBy('vendor.category')
      .getRawMany();

    // Vendor ratings distribution
    const ratingDistribution = await this.vendorRepository
      .createQueryBuilder('vendor')
      .select('ROUND(vendor.rating, 1)', 'rating')
      .addSelect('COUNT(vendor.id)', 'count')
      .groupBy('ROUND(vendor.rating, 1)')
      .orderBy('rating', 'DESC')
      .getRawMany();

    // Revenue by vendor (from payments)
    const revenueByVendor = await this.paymentRepository
      .createQueryBuilder('payment')
      .leftJoin('payment.vendor', 'vendor')
      .select('vendor.name', 'vendorName')
      .addSelect('vendor.id', 'vendorId')
      .addSelect('SUM(payment.amount)', 'totalRevenue')
      .addSelect('COUNT(payment.id)', 'totalPayments')
      .where('payment.status = :status', { status: PaymentStatus.COMPLETED })
      .andWhere(dateFilter['createdAt'] ? 'payment.createdAt BETWEEN :start AND :end' : '1=1',
        dateFilter['createdAt'] ? { start: startDate, end: endDate } : {})
      .groupBy('vendor.id, vendor.name')
      .orderBy('totalRevenue', 'DESC')
      .limit(10)
      .getRawMany();

    return {
      topVendors,
      categories: vendorCategories,
      ratings: ratingDistribution,
      revenue: revenueByVendor
    };
  }

  // Financial analytics
  async getFinancialAnalytics(startDate?: Date, endDate?: Date): Promise<any> {
    const dateFilter = startDate && endDate ? { createdAt: Between(startDate, endDate) } : {};

    // Revenue metrics
    const revenueResult = await this.paymentRepository
      .createQueryBuilder('payment')
      .select([
        'SUM(payment.amount) as totalRevenue',
        'SUM(payment.platformRevenue) as platformRevenue',
        'SUM(payment.vendorCommission) as vendorCommission',
        'SUM(payment.customerFee) as customerFee',
        'COUNT(payment.id) as totalTransactions'
      ])
      .where('payment.status = :status', { status: PaymentStatus.COMPLETED })
      .andWhere(dateFilter['createdAt'] ? 'payment.createdAt BETWEEN :start AND :end' : '1=1',
        dateFilter['createdAt'] ? { start: startDate, end: endDate } : {})
      .getRawOne();

    // Revenue trends by date
    const revenueTrends = await this.paymentRepository
      .createQueryBuilder('payment')
      .select([
        'DATE(payment.createdAt) as date',
        'SUM(payment.amount) as dailyRevenue',
        'COUNT(payment.id) as dailyTransactions'
      ])
      .where('payment.status = :status', { status: PaymentStatus.COMPLETED })
      .andWhere(dateFilter['createdAt'] ? 'payment.createdAt BETWEEN :start AND :end' : '1=1',
        dateFilter['createdAt'] ? { start: startDate, end: endDate } : {})
      .groupBy('DATE(payment.createdAt)')
      .orderBy('date', 'ASC')
      .getRawMany();

    // Payment method distribution
    const paymentMethodDistribution = await this.paymentRepository
      .createQueryBuilder('payment')
      .select('payment.method', 'method')
      .addSelect('COUNT(payment.id)', 'count')
      .addSelect('SUM(payment.amount)', 'totalAmount')
      .where('payment.status = :status', { status: PaymentStatus.COMPLETED })
      .groupBy('payment.method')
      .getRawMany();

    // Transaction status distribution
    const transactionStatus = await this.paymentRepository
      .createQueryBuilder('payment')
      .select('payment.status', 'status')
      .addSelect('COUNT(payment.id)', 'count')
      .groupBy('payment.status')
      .getRawMany();

    return {
      revenue: {
        totalRevenue: parseFloat(revenueResult.totalRevenue) || 0,
        platformRevenue: parseFloat(revenueResult.platformRevenue) || 0,
        vendorCommission: parseFloat(revenueResult.vendorCommission) || 0,
        customerFee: parseFloat(revenueResult.customerFee) || 0,
        totalTransactions: parseInt(revenueResult.totalTransactions) || 0
      },
      trends: revenueTrends,
      paymentMethods: paymentMethodDistribution,
      transactionStatus
    };
  }

  // Exportable analytics data
  async exportAnalyticsData(
    type: 'users' | 'events' | 'vendors' | 'bookings' | 'payments',
    startDate?: Date,
    endDate?: Date
  ): Promise<any[]> {
    const dateFilter = startDate && endDate ? { createdAt: Between(startDate, endDate) } : {};

    switch (type) {
      case 'users':
        return await this.userRepository.find({
          where: dateFilter,
          select: ['id', 'name', 'email', 'role', 'isActive', 'isVerified', 'createdAt']
        });
      
      case 'events':
        return await this.eventRepository.find({
          where: dateFilter,
          select: ['id', 'name', 'type', 'date', 'location', 'createdAt']
        });
      
      case 'vendors':
        return await this.vendorRepository.find({
          where: dateFilter,
          select: ['id', 'name', 'category', 'rating', 'bookingCount', 'createdAt']
        });
      
      case 'bookings':
        return await this.bookingRepository.find({
          where: { ...dateFilter, status: Raw(alias => `${alias} != 'CANCELLED'`) },
          relations: ['user', 'vendor'],
          select: {
            id: true,
            status: true,
            amount: true,
            bookingDate: true,
            createdAt: true,
            user: { id: true, name: true, email: true },
            vendor: { id: true, name: true, category: true }
          }
        });
      
      case 'payments':
        return await this.paymentRepository.find({
          where: { ...dateFilter, status: PaymentStatus.COMPLETED },
          relations: ['user', 'vendor', 'booking'],
          select: {
            id: true,
            amount: true,
            status: true,
            method: true,
            createdAt: true,
            user: { id: true, name: true, email: true },
            vendor: { id: true, name: true, category: true },
            booking: { id: true }
          }
        });
      
      default:
        return [];
    }
  }

  // Booking analytics
  async getBookingAnalytics(startDate?: Date, endDate?: Date): Promise<any> {
    const dateFilter = startDate && endDate ? { createdAt: Between(startDate, endDate) } : {};

    // Booking status distribution
    const bookingStatus = await this.bookingRepository
      .createQueryBuilder('booking')
      .select('booking.status', 'status')
      .addSelect('COUNT(booking.id)', 'count')
      .groupBy('booking.status')
      .getRawMany();

    // Bookings by date
    const bookingsByDate = await this.bookingRepository
      .createQueryBuilder('booking')
      .select('DATE(booking.createdAt)', 'date')
      .addSelect('COUNT(booking.id)', 'count')
      .where(dateFilter['createdAt'] ? 'booking.createdAt BETWEEN :start AND :end' : '1=1',
        dateFilter['createdAt'] ? { start: startDate, end: endDate } : {})
      .groupBy('DATE(booking.createdAt)')
      .orderBy('date', 'ASC')
      .getRawMany();

    // Popular vendors by bookings
    const popularVendors = await this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoin('booking.vendor', 'vendor')
      .select('vendor.name', 'vendorName')
      .addSelect('COUNT(booking.id)', 'bookingCount')
      .groupBy('vendor.id, vendor.name')
      .orderBy('bookingCount', 'DESC')
      .limit(10)
      .getRawMany();

    // Booking conversion rate
    const totalBookings = await this.bookingRepository.count();
    const completedBookings = await this.bookingRepository.count({
      where: { status: BookingStatus.COMPLETED }
    });
    const conversionRate = totalBookings > 0 ? (completedBookings / totalBookings) * 100 : 0;

    return {
      status: bookingStatus,
      trends: bookingsByDate,
      popularVendors,
      conversionRate: parseFloat(conversionRate.toFixed(2))
    };
  }

  // Combined analytics report
  async getComprehensiveAnalyticsReport(startDate?: Date, endDate?: Date): Promise<any> {
    return {
      dashboard: await this.getDashboardAnalytics('system', startDate, endDate), // Using 'system' as placeholder
      userGrowth: await this.getUserGrowthAnalytics(startDate, endDate),
      eventTrends: await this.getEventTrendsAnalytics(startDate, endDate),
      vendorPerformance: await this.getVendorPerformanceAnalytics(startDate, endDate),
      financial: await this.getFinancialAnalytics(startDate, endDate),
      bookings: await this.getBookingAnalytics(startDate, endDate)
    };
  }
}