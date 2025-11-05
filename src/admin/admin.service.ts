import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Brackets, FindOperator } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { Vendor } from '../database/entities/vendor.entity';
import { Booking, BookingStatus } from '../database/entities/booking.entity';
import { Payment, PaymentStatus } from '../database/entities/payment.entity';
import { Event } from '../database/entities/event.entity';
import { ModerationLog, ModerationStatus } from '../database/entities/moderation-log.entity';
import { TransactionFee, FeeStatus } from '../database/entities/transaction-fee.entity';
import { Subscription, SubscriptionStatus } from '../database/entities/subscription.entity';
import { UserActivityLog } from '../database/entities/user-activity-log.entity';
import { 
  AdminUpdateUserDto, 
  AdminUpdateVendorDto, 
  AdminUpdateBookingDto, 
  AdminAnalyticsQueryDto 
} from './dto/admin.dto';
import { 
  CreateModerationLogDto,
  UpdateModerationLogDto,
  UpdateTransactionFeeDto,
  CreateTransactionFeeDto,
  AdminDashboardDto,
  GetModerationLogsDto,
  GetUserActivityLogsDto,
  CreateSubscriptionDto,
  UpdateSubscriptionDto,
  CreateUserActivityLogDto
} from './dto/admin-enhanced.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
    @InjectRepository(ModerationLog)
    private moderationLogRepository: Repository<ModerationLog>,
    @InjectRepository(TransactionFee)
    private transactionFeeRepository: Repository<TransactionFee>,
    @InjectRepository(Subscription)
    private subscriptionRepository: Repository<Subscription>,
    @InjectRepository(UserActivityLog)
    private userActivityLogRepository: Repository<UserActivityLog>,
  ) {}

  // User management
  async getUser(id: string): Promise<User> {
    return await this.userRepository.findOne({ where: { id } });
  }

  async getUsers(page: number = 1, limit: number = 10): Promise<{ users: User[]; total: number }> {
    const [users, total] = await this.userRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' }
    });
    return { users, total };
  }

  async updateUser(id: string, updateDto: AdminUpdateUserDto): Promise<User> {
    await this.userRepository.update(id, updateDto);
    return await this.userRepository.findOne({ where: { id } });
  }

  async suspendUser(id: string): Promise<User> {
    await this.userRepository.update(id, { isSuspended: true });
    return await this.userRepository.findOne({ where: { id } });
  }

  async activateUser(id: string): Promise<User> {
    await this.userRepository.update(id, { isSuspended: false });
    return await this.userRepository.findOne({ where: { id } });
  }

  // Vendor management
  async getVendor(id: string): Promise<Vendor> {
    return await this.vendorRepository.findOne({ 
      where: { id },
      relations: ['user']
    });
  }

  async getVendors(page: number = 1, limit: number = 10): Promise<{ vendors: Vendor[]; total: number }> {
    const [vendors, total] = await this.vendorRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
      relations: ['user']
    });
    return { vendors, total };
  }

  async updateVendor(id: string, updateDto: AdminUpdateVendorDto): Promise<Vendor> {
    await this.vendorRepository.update(id, updateDto);
    return await this.vendorRepository.findOne({ 
      where: { id },
      relations: ['user']
    });
  }

  async approveVendor(id: string): Promise<Vendor> {
    await this.vendorRepository.update(id, { isActive: true });
    return await this.vendorRepository.findOne({ 
      where: { id },
      relations: ['user']
    });
  }

  async setFeaturedVendor(id: string, isFeatured: boolean): Promise<Vendor> {
    await this.vendorRepository.update(id, { isFeatured });
    return await this.vendorRepository.findOne({ 
      where: { id },
      relations: ['user']
    });
  }

  // Booking management
  async getBooking(id: string): Promise<Booking> {
    return await this.bookingRepository.findOne({ 
      where: { id },
      relations: ['user', 'vendor', 'event']
    });
  }

  async getBookings(page: number = 1, limit: number = 10): Promise<{ bookings: Booking[]; total: number }> {
    const [bookings, total] = await this.bookingRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
      relations: ['user', 'vendor', 'event']
    });
    return { bookings, total };
  }

  async updateBooking(id: string, updateDto: AdminUpdateBookingDto): Promise<Booking> {
    const { status, ...updateData } = updateDto;
    const updatePayload: any = { ...updateData };
    
    if (status) {
      updatePayload.status = status as any; // Cast to any to bypass type checking
    }
    
    await this.bookingRepository.update(id, updatePayload);
    return await this.bookingRepository.findOne({ 
      where: { id },
      relations: ['user', 'vendor', 'event']
    });
  }

  async getPaymentsByStatus(status: PaymentStatus, page: number = 1, limit: number = 10): Promise<{ payments: Payment[]; total: number }> {
    const [payments, total] = await this.paymentRepository.findAndCount({
      where: { status },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    
    return { payments, total };
  }

  // Analytics and reporting
  async getAnalytics(query: AdminAnalyticsQueryDto): Promise<any> {
    const startDate = query.startDate ? new Date(query.startDate) : new Date(0);
    const endDate = query.endDate ? new Date(query.endDate) : new Date();

    // Basic analytics
    const totalUsers = await this.userRepository.count();
    const totalVendors = await this.vendorRepository.count();
    const totalBookings = await this.bookingRepository.count();
    
    const completedBookings = await this.bookingRepository.count({
      where: { status: BookingStatus.COMPLETED }
    });
    
    const totalPayments = await this.paymentRepository.count();
    const successfulPayments = await this.paymentRepository.count({
      where: { status: PaymentStatus.COMPLETED }
    });
    
    // Revenue analytics
    const totalRevenueResult = await this.paymentRepository
      .createQueryBuilder('payment')
      .select('SUM(payment.platformRevenue)', 'totalRevenue')
      .where('payment.status = :status', { status: PaymentStatus.COMPLETED })
      .andWhere('payment.createdAt BETWEEN :start AND :end', { start: startDate, end: endDate })
      .getRawOne();
    
    const totalRevenue = totalRevenueResult.totalRevenue || 0;

    // User growth analytics
    const userGrowth = await this.userRepository
      .createQueryBuilder('user')
      .select('DATE(user.createdAt)', 'date')
      .addSelect('COUNT(user.id)', 'count')
      .where('user.createdAt BETWEEN :start AND :end', { start: startDate, end: endDate })
      .groupBy('DATE(user.createdAt)')
      .orderBy('date', 'ASC')
      .getRawMany();

    // Top vendors by booking count
    const topVendors = await this.vendorRepository
      .createQueryBuilder('vendor')
      .select(['vendor.id', 'vendor.name', 'vendor.bookingCount'])
      .orderBy('vendor.bookingCount', 'DESC')
      .limit(10)
      .getMany();

    return {
      totalUsers,
      totalVendors,
      totalBookings,
      completedBookings,
      totalPayments,
      successfulPayments,
      totalRevenue,
      userGrowth,
      topVendors,
    };
  }

  async getSystemStats(): Promise<any> {
    const totalUsers = await this.userRepository.count();
    const totalVendors = await this.vendorRepository.count();
    const totalBookings = await this.bookingRepository.count();
    const totalEvents = await this.eventRepository.count();
    
    const activeUsers = await this.userRepository.count({ where: { isActive: true } });
    const verifiedUsers = await this.userRepository.count({ where: { isVerified: true } });
    
    const activeVendors = await this.vendorRepository.count({ where: { isActive: true } });
    const featuredVendors = await this.vendorRepository.count({ where: { isFeatured: true } });
    
    const pendingBookings = await this.bookingRepository.count({ where: { status: BookingStatus.PENDING } });
    const confirmedBookings = await this.bookingRepository.count({ where: { status: BookingStatus.CONFIRMED } });
    const completedBookings = await this.bookingRepository.count({ where: { status: BookingStatus.COMPLETED } });

    return {
      totalUsers,
      totalVendors,
      totalBookings,
      totalEvents,
      activeUsers,
      verifiedUsers,
      activeVendors,
      featuredVendors,
      pendingBookings,
      confirmedBookings,
      completedBookings,
    };
  }

  // Content moderation methods
  async createModerationLog(createDto: CreateModerationLogDto, moderatorId: string): Promise<ModerationLog> {
    const moderationLog = new ModerationLog();
    Object.assign(moderationLog, createDto);
    moderationLog.status = ModerationStatus.PENDING;
    moderationLog.moderatorId = moderatorId;
    
    // Handle submittedBy relationship if needed
    if (createDto.submittedById) {
      const submittedBy = await this.userRepository.findOne({ where: { id: createDto.submittedById } });
      if (submittedBy) {
        moderationLog.submittedBy = submittedBy;
        moderationLog.submittedById = createDto.submittedById;
      }
    }
    
    return await this.moderationLogRepository.save(moderationLog);
  }

  async getModerationLogs(filterDto: GetModerationLogsDto): Promise<{ logs: ModerationLog[]; total: number }> {
    const queryBuilder = this.moderationLogRepository.createQueryBuilder('log')
      .leftJoinAndSelect('log.submittedBy', 'submittedBy')
      .leftJoinAndSelect('log.moderator', 'moderator');
    
    if (filterDto.contentType) {
      queryBuilder.andWhere('log.contentType = :contentType', { contentType: filterDto.contentType });
    }
    
    if (filterDto.status) {
      queryBuilder.andWhere('log.status = :status', { status: filterDto.status });
    }
    
    if (filterDto.submittedById) {
      queryBuilder.andWhere('log.submittedById = :submittedById', { submittedById: filterDto.submittedById });
    }
    
    if (filterDto.moderatorId) {
      queryBuilder.andWhere('log.moderatorId = :moderatorId', { moderatorId: filterDto.moderatorId });
    }
    
    const page = filterDto.page || 1;
    const limit = filterDto.limit || 10;
    
    queryBuilder
      .orderBy('log.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);
    
    const [logs, total] = await queryBuilder.getManyAndCount();
    
    return { logs, total };
  }

  async getModerationLog(id: string): Promise<ModerationLog> {
    return await this.moderationLogRepository.findOne({ 
      where: { id },
      relations: ['submittedBy', 'moderator']
    });
  }

  async updateModerationLog(id: string, updateDto: UpdateModerationLogDto, moderatorId: string): Promise<ModerationLog> {
    const log = await this.moderationLogRepository.findOne({ where: { id } });
    if (!log) {
      throw new Error('Moderation log not found');
    }

    // Update the status and notes
    log.status = updateDto.status;
    if (updateDto.notes) {
      log.notes = updateDto.notes;
    }
    
    // Update the moderator if provided
    if (moderatorId) {
      const moderator = await this.userRepository.findOne({ where: { id: moderatorId } });
      if (moderator) {
        log.moderator = moderator;
        log.moderatorId = moderatorId;
      }
    }
    
    return await this.moderationLogRepository.save(log);
  }

  async getPendingModerationCount(): Promise<number> {
    return await this.moderationLogRepository.count({ 
      where: { status: ModerationStatus.PENDING } 
    });
  }

  // Transaction fee management
  async createTransactionFee(createDto: CreateTransactionFeeDto): Promise<TransactionFee> {
    const transactionFee = new TransactionFee();
    Object.assign(transactionFee, createDto);
    
    // Set status based on the amount paid field (default to 0 if not provided)
    const amountPaid = createDto.amountPaid || 0;
    if (amountPaid >= createDto.amount) {
      transactionFee.status = FeeStatus.PAID;
      transactionFee.isPaid = true;
    } else {
      transactionFee.status = FeeStatus.PENDING;
      transactionFee.isPaid = false;
    }

    return await this.transactionFeeRepository.save(transactionFee);
  }

  async getTransactionFees(
    page: number = 1, 
    limit: number = 10,
    userId?: string,
    vendorId?: string,
    type?: string
  ): Promise<{ fees: TransactionFee[]; total: number }> {
    const query = this.transactionFeeRepository.createQueryBuilder('fee');
    
    if (userId) {
      query.andWhere('fee.userId = :userId', { userId });
    }
    
    if (vendorId) {
      query.andWhere('fee.vendorId = :vendorId', { vendorId });
    }
    
    if (type) {
      query.andWhere('fee.type = :type', { type });
    }
    
    const [fees, total] = await query
      .orderBy('fee.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
      
    return { fees, total };
  }

  async getTransactionFee(id: string): Promise<TransactionFee> {
    return await this.transactionFeeRepository.findOne({ 
      where: { id },
      relations: ['user', 'vendor']
    });
  }

  async updateTransactionFee(id: string, updateDto: UpdateTransactionFeeDto): Promise<TransactionFee> {
    const fee = await this.transactionFeeRepository.findOne({ where: { id } });
    if (!fee) {
      throw new Error('Transaction fee not found');
    }

    Object.assign(fee, updateDto);
    
    // Update status based on amount paid
    if (updateDto.amountPaid !== undefined) {
      if (updateDto.amountPaid >= fee.amount) {
        fee.status = FeeStatus.PAID;
        fee.isPaid = true;
      } else {
        fee.status = FeeStatus.PENDING;
        fee.isPaid = false;
      }
    }
    
    // If marked as paid but amount doesn't match, update accordingly
    if (updateDto.isPaid !== undefined) {
      fee.isPaid = updateDto.isPaid;
      if (updateDto.isPaid && fee.amountPaid < fee.amount) {
        fee.amountPaid = fee.amount; // Set to full amount if marked as paid
      }
      fee.status = updateDto.isPaid ? FeeStatus.PAID : FeeStatus.PENDING;
    }

    return await this.transactionFeeRepository.save(fee);
  }

  async getOutstandingFees(userId?: string, vendorId?: string): Promise<TransactionFee[]> {
    const queryBuilder = this.transactionFeeRepository.createQueryBuilder('fee')
      .where('fee.status = :status', { status: FeeStatus.PENDING });
    
    if (userId) {
      queryBuilder.andWhere('fee.userId = :userId', { userId });
    }
    
    if (vendorId) {
      queryBuilder.andWhere('fee.vendorId = :vendorId', { vendorId });
    }
    
    return await queryBuilder
      .orderBy('fee.dueDate', 'ASC')
      .getMany();
  }

  // Subscription management
  async createSubscription(createDto: CreateSubscriptionDto): Promise<Subscription> {
    const subscription = new Subscription();
    Object.assign(subscription, createDto);
    
    // Set active status based on dates
    const now = new Date();
    subscription.isActive = now >= createDto.startDate && now <= createDto.endDate;
    
    // Get the user
    const user = await this.userRepository.findOne({ where: { id: createDto.userId } });
    if (!user) {
      throw new Error('User not found');
    }
    
    subscription.user = user;
    subscription.userId = createDto.userId;

    return await this.subscriptionRepository.save(subscription);
  }

  async getSubscriptions(
    page: number = 1,
    limit: number = 10,
    userId?: string,
    status?: string
  ): Promise<{ subscriptions: Subscription[]; total: number }> {
    const queryBuilder = this.subscriptionRepository.createQueryBuilder('sub')
      .leftJoinAndSelect('sub.user', 'user');
    
    if (userId) {
      queryBuilder.andWhere('sub.userId = :userId', { userId });
    }
    
    if (status) {
      queryBuilder.andWhere('sub.status = :status', { status });
    }
    
    const [subscriptions, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('sub.startDate', 'DESC')
      .getManyAndCount();
    
    return { subscriptions, total };
  }

  async getSubscription(id: string): Promise<Subscription> {
    return await this.subscriptionRepository.findOne({ 
      where: { id },
      relations: ['user']
    });
  }

  async updateSubscription(id: string, updateDto: UpdateSubscriptionDto): Promise<Subscription> {
    const subscription = await this.subscriptionRepository.findOne({ where: { id } });
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    Object.assign(subscription, updateDto);
    
    // Update active status based on current date and status
    const now = new Date();
    if (updateDto.status === 'EXPIRED' || updateDto.status === 'CANCELLED') {
      subscription.isActive = false;
    } else if (updateDto.status === 'ACTIVE') {
      subscription.isActive = now >= subscription.startDate && now <= subscription.endDate;
    }

    return await this.subscriptionRepository.save(subscription);
  }

  async getUserActiveSubscription(userId: string): Promise<Subscription | null> {
    const now = new Date();
    return await this.subscriptionRepository.createQueryBuilder('subscription')
      .where('subscription.userId = :userId', { userId })
      .andWhere('subscription.status = :status', { status: 'ACTIVE' })
      .andWhere('subscription.isActive = :isActive', { isActive: true })
      .andWhere('subscription.startDate <= :now', { now })
      .andWhere('subscription.endDate >= :now', { now })
      .getOne();
  }

  // User activity logging
  async logActivity(createDto: CreateUserActivityLogDto, userId: string): Promise<UserActivityLog> {
    const activityLog = new UserActivityLog();
    Object.assign(activityLog, createDto);
    
    // Get the user
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }
    
    activityLog.user = user;
    activityLog.userId = userId;

    return await this.userActivityLogRepository.save(activityLog);
  }

  async getUserActivityLogs(filterDto: GetUserActivityLogsDto): Promise<{ logs: UserActivityLog[]; total: number }> {
    const queryBuilder = this.userActivityLogRepository.createQueryBuilder('log')
      .leftJoinAndSelect('log.user', 'user');
    
    if (filterDto.activityType) {
      queryBuilder.andWhere('log.activityType = :activityType', { activityType: filterDto.activityType });
    }
    
    if (filterDto.userId) {
      queryBuilder.andWhere('log.userId = :userId', { userId: filterDto.userId });
    }
    
    if (filterDto.startDate) {
      queryBuilder.andWhere('log.createdAt >= :startDate', { startDate: filterDto.startDate });
    }
    
    if (filterDto.endDate) {
      queryBuilder.andWhere('log.createdAt <= :endDate', { endDate: filterDto.endDate });
    }
    
    const page = filterDto.page || 1;
    const limit = filterDto.limit || 10;
    
    queryBuilder
      .orderBy('log.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);
    
    const [logs, total] = await queryBuilder.getManyAndCount();
    
    return { logs, total };
  }

  async getUserActivityLog(id: string): Promise<UserActivityLog> {
    return await this.userActivityLogRepository.findOne({ 
      where: { id },
      relations: ['user']
    });
  }

  // Admin dashboard
  async getAdminDashboardData(query: AdminDashboardDto): Promise<any> {
    const startDate = query.startDate || new Date(0);
    const endDate = query.endDate || new Date();
    
    // Overall stats
    const totalUsers = await this.userRepository.count();
    const totalVendors = await this.vendorRepository.count();
    const totalBookings = await this.bookingRepository.count();
    const totalEvents = await this.eventRepository.count();
    
    const activeUsers = await this.userRepository.createQueryBuilder('user')
      .where('user.isActive = :isActive', { isActive: true })
      .andWhere('user.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .getCount();
    
    const activeVendors = await this.vendorRepository.createQueryBuilder('vendor')
      .where('vendor.isActive = :isActive', { isActive: true })
      .andWhere('vendor.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .getCount();
    
    // Revenue data
    const payments = await this.paymentRepository
      .createQueryBuilder('payment')
      .select([
        `SUM(CASE WHEN payment.status = '${PaymentStatus.COMPLETED}' THEN payment.amount ELSE 0 END) as totalRevenue`,
        `SUM(CASE WHEN payment.status = '${PaymentStatus.COMPLETED}' THEN payment.platformRevenue ELSE 0 END) as platformRevenue`,
        'COUNT(payment.id) as totalPayments',
        `COUNT(CASE WHEN payment.status = '${PaymentStatus.COMPLETED}' THEN 1 END) as successfulPayments`
      ])
      .where('payment.createdAt BETWEEN :start AND :end', { start: startDate, end: endDate })
      .getRawOne();
    
    // Growth analytics
    const userGrowthQuery = this.userRepository
      .createQueryBuilder('user')
      .select([
        'DATE(user.createdAt) as date',
        'COUNT(user.id) as count'
      ])
      .where('user.createdAt BETWEEN :start AND :end', { start: startDate, end: endDate });
      
    if (query.granularity === 'week') {
      userGrowthQuery.groupBy('YEARWEEK(user.createdAt)');
    } else if (query.granularity === 'month') {
      userGrowthQuery.groupBy('YEAR(user.createdAt), MONTH(user.createdAt)');
    } else {
      userGrowthQuery.groupBy('DATE(user.createdAt)');
    }
    
    userGrowthQuery.orderBy('date', 'ASC');
    
    const userGrowth = await userGrowthQuery.getRawMany();
    
    // Recent activities
    const recentActivities = await this.userActivityLogRepository
      .createQueryBuilder('log')
      .leftJoinAndSelect('log.user', 'user')
      .where('log.createdAt BETWEEN :start AND :end', { start: startDate, end: endDate })
      .orderBy('log.createdAt', 'DESC')
      .limit(10)
      .getMany();
    
    // Pending items
    const pendingModeration = await this.moderationLogRepository.count({
      where: { status: ModerationStatus.PENDING }
    });
    
    const pendingBookings = await this.bookingRepository.createQueryBuilder('booking')
      .where('booking.status = :status', { status: 'PENDING' })
      .andWhere('booking.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .getCount();
    
    const outstandingFees = await this.transactionFeeRepository.createQueryBuilder('fee')
      .where('fee.status = :status', { status: 'PENDING' })
      .andWhere('fee.createdAt BETWEEN :startDate AND :endDate', { startDate, endDate })
      .getCount();

    return {
      stats: {
        totalUsers,
        totalVendors,
        totalBookings,
        totalEvents,
        activeUsers,
        activeVendors,
        payments: {
          totalRevenue: parseFloat(payments.totalRevenue) || 0,
          platformRevenue: parseFloat(payments.platformRevenue) || 0,
          totalPayments: parseInt(payments.totalPayments) || 0,
          successfulPayments: parseInt(payments.successfulPayments) || 0,
        }
      },
      growth: userGrowth,
      recentActivities,
      pendingItems: {
        moderation: pendingModeration,
        bookings: pendingBookings,
        fees: outstandingFees
      }
    };
  }
}