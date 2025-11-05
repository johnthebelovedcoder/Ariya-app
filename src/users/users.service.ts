import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { User, UserRole } from '../database/entities/user.entity';
import { EventTemplate } from '../database/entities/event-template.entity';
import { UserAnalytics } from '../database/entities/user-analytics.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { 
  CreateEventTemplateDto, 
  UpdateEventTemplateDto, 
  UseEventTemplateDto,
  GetUserAnalyticsDto,
  UpdateUserProfileDto,
  SocialLoginDto,
  ExportEventDto,
  ImportEventDto
} from './dto/enhanced-user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(EventTemplate)
    private eventTemplateRepository: Repository<EventTemplate>,
    @InjectRepository(UserAnalytics)
    private userAnalyticsRepository: Repository<UserAnalytics>,
  ) {}

  async findAll(): Promise<User[]> {
    return await this.userRepository.find();
  }

  async findOne(id: string): Promise<User> {
    return await this.userRepository.findOne({ 
      where: { id },
      relations: ['events', 'bookings', 'sentMessages', 'receivedMessages', 'eventTemplates', 'analytics']
    });
  }

  async findByEmail(email: string): Promise<User> {
    return await this.userRepository.findOne({ 
      where: { email },
      relations: ['events', 'bookings', 'sentMessages', 'receivedMessages', 'eventTemplates', 'analytics']
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto, currentUser: User): Promise<User> {
    // Check if user has permission to update the user
    if (currentUser.role !== UserRole.ADMIN && currentUser.id !== id) {
      throw new ForbiddenException('You do not have permission to update this user');
    }
    
    await this.userRepository.update(id, updateUserDto);
    return await this.userRepository.findOne({ where: { id } });
  }

  async remove(id: string, currentUser: User): Promise<void> {
    // Check if user has permission to delete the user
    if (currentUser.role !== UserRole.ADMIN && currentUser.id !== id) {
      throw new ForbiddenException('You do not have permission to delete this user');
    }
    
    await this.userRepository.delete(id);
  }

  async search(searchTerm: string): Promise<User[]> {
    return await this.userRepository.find({
      where: [
        { name: Like(`%${searchTerm}%`) },
        { email: Like(`%${searchTerm}%`) },
      ],
    });
  }

  // Methods for API spec compliance
  async findWithPagination(page: number = 1, limit: number = 10): Promise<{ data: User[]; total: number; page: number; limit: number }> {
    const [data, total] = await this.userRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' }
    });

    return {
      data,
      total,
      page,
      limit
    };
  }

  async updateAvatar(userId: string, avatarUrl: string, currentUser: User): Promise<User> {
    if (currentUser.role !== UserRole.ADMIN && currentUser.id !== userId) {
      throw new ForbiddenException('You do not have permission to update this avatar');
    }
    
    await this.userRepository.update(userId, { avatarUrl });
    return await this.userRepository.findOne({ where: { id: userId } });
  }

  // Enhanced user features

  // Event template methods
  async createEventTemplate(userId: string, createTemplateDto: CreateEventTemplateDto): Promise<EventTemplate> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    const template = new EventTemplate();
    Object.assign(template, createTemplateDto);
    template.createdBy = user;

    return await this.eventTemplateRepository.save(template);
  }

  async getEventTemplates(userId: string): Promise<EventTemplate[]> {
    return await this.eventTemplateRepository.find({
      where: { createdById: userId },
      order: { createdAt: 'DESC' }
    });
  }

  async getPublicEventTemplates(): Promise<EventTemplate[]> {
    return await this.eventTemplateRepository.find({
      where: { isPublic: true },
      order: { usageCount: 'DESC', createdAt: 'DESC' }
    });
  }

  async getEventTemplate(id: string): Promise<EventTemplate> {
    return await this.eventTemplateRepository.findOne({ where: { id } });
  }

  async updateEventTemplate(id: string, updateTemplateDto: UpdateEventTemplateDto): Promise<EventTemplate> {
    await this.eventTemplateRepository.update(id, updateTemplateDto);
    return await this.eventTemplateRepository.findOne({ where: { id } });
  }

  async deleteEventTemplate(id: string): Promise<void> {
    await this.eventTemplateRepository.delete(id);
  }

  async useEventTemplate(userId: string, useTemplateDto: UseEventTemplateDto): Promise<any> {
    const template = await this.eventTemplateRepository.findOne({ where: { id: useTemplateDto.templateId } });
    if (!template) {
      throw new Error('Template not found');
    }

    // Update usage count
    template.usageCount = (template.usageCount || 0) + 1;
    await this.eventTemplateRepository.save(template);

    // Return the template configuration to be used for creating a new event
    return {
      templateId: template.id,
      name: useTemplateDto.eventName || template.name,
      configuration: template.configuration,
      designOptions: template.designOptions
    };
  }

  // User analytics methods
  async getUserAnalytics(userId: string): Promise<UserAnalytics> {
    // Get the most recent analytics record
    return await this.userAnalyticsRepository.findOne({
      where: { userId },
      order: { createdAt: 'DESC' }
    });
  }

  async createUserAnalytics(userId: string): Promise<UserAnalytics> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    // Calculate metrics based on user's data
    const userWithRelations = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['events', 'bookings', 'sentMessages', 'receivedMessages']
    });

    const analytics = new UserAnalytics();
    analytics.user = user;
    analytics.metrics = {
      eventsCreated: userWithRelations.events ? userWithRelations.events.length : 0,
      eventsCompleted: userWithRelations.events ? 
        userWithRelations.events.filter(e => e.isCompleted).length : 0,
      vendorsUsed: userWithRelations.bookings ? 
        [...new Set(userWithRelations.bookings.map(b => b.vendorId))].length : 0,
      totalSpent: userWithRelations.payments ? 
        userWithRelations.payments.reduce((sum, p) => sum + (p.amount || 0), 0) : 0,
      messagesSent: userWithRelations.sentMessages ? userWithRelations.sentMessages.length : 0,
      messagesReceived: userWithRelations.receivedMessages ? userWithRelations.receivedMessages.length : 0,
      avgResponseTime: 0, // This would require more complex logic
      engagementRate: 0, // Calculated based on activity
      lastActiveDate: user.lastLoginAt || user.updatedAt,
      activeDays: 0, // Would need to track login history
      mostUsedFeatures: ['events', 'messaging', 'vendors'] // Placeholder
    };

    return await this.userAnalyticsRepository.save(analytics);
  }

  async updateUserAnalytics(userId: string, updateData: Partial<UserAnalytics>): Promise<UserAnalytics> {
    const currentAnalytics = await this.getUserAnalytics(userId);
    
    if (!currentAnalytics) {
      // If no analytics exist, create new ones
      return await this.createUserAnalytics(userId);
    }

    Object.assign(currentAnalytics, updateData);
    return await this.userAnalyticsRepository.save(currentAnalytics);
  }

  async getDashboardData(userId: string): Promise<any> {
    const user = await this.userRepository.findOne({ 
      where: { id: userId },
      relations: ['events', 'bookings', 'sentMessages', 'receivedMessages']
    });

    const analytics = await this.getUserAnalytics(userId);
    
    // Get upcoming events
    const upcomingEvents = user.events?.filter(e => new Date(e.date) > new Date()) || [];
    
    // Get recent messages
    const recentMessages = [...(user.sentMessages || []), ...(user.receivedMessages || [])]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

    // Get recent bookings
    const recentBookings = user.bookings?.slice(0, 5) || [];

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        isVerified: user.isVerified
      },
      summary: {
        totalEvents: user.events?.length || 0,
        completedEvents: user.events?.filter(e => e.isCompleted).length || 0,
        totalBookings: user.bookings?.length || 0,
        activeEvents: upcomingEvents.length,
        unreadMessages: user.receivedMessages?.filter(m => !m.isRead).length || 0
      },
      analytics: analytics?.metrics,
      recentActivity: {
        upcomingEvents,
        recentMessages,
        recentBookings
      }
    };
  }

  // Profile update methods
  async updateUserProfile(userId: string, updateUserProfileDto: UpdateUserProfileDto): Promise<User> {
    await this.userRepository.update(userId, updateUserProfileDto);
    return await this.userRepository.findOne({ where: { id: userId } });
  }

  // Additional methods required by API spec
  async getNotifications(userId: string): Promise<any[]> {
    // In a real implementation, this would return user notifications
    // For now, returning an empty array
    return [];
  }

  async getEventsForUser(userId: string): Promise<any[]> {
    // This should return events related to the user
    const user = await this.userRepository.findOne({ 
      where: { id: userId },
      relations: ['events']
    });
    return user?.events || [];
  }

  async getPreferences(userId: string): Promise<any> {
    // In a real implementation, this would return user preferences
    // For now, returning default preferences
    return {
      theme: 'light',
      language: 'en',
      timezone: 'UTC',
      notifications: {
        email: true,
        push: true,
        sms: false
      }
    };
  }

  async updatePreferences(userId: string, preferences: any, currentUser: User): Promise<any> {
    if (currentUser.role !== UserRole.ADMIN && currentUser.id !== userId) {
      throw new ForbiddenException('You do not have permission to update these preferences');
    }
    
    // In a real implementation, this would update user preferences in a dedicated table
    // For now, returning the preferences
    return { ...preferences };
  }

  async getCurrentUserProfile(userId: string): Promise<User> {
    return await this.userRepository.findOne({ 
      where: { id: userId },
      relations: ['events', 'bookings', 'analytics']
    });
  }

  async updateCurrentUserProfile(userId: string, profileData: UpdateUserProfileDto, currentUser: User): Promise<User> {
    if (currentUser.id !== userId) {
      throw new ForbiddenException('You can only update your own profile');
    }
    
    await this.userRepository.update(userId, profileData);
    return await this.userRepository.findOne({ where: { id: userId } });
  }

  async updateCurrentUserPassword(userId: string, newPassword: string, currentUser: User): Promise<User> {
    if (currentUser.id !== userId) {
      throw new ForbiddenException('You can only update your own password');
    }
    
    // In a real implementation, the password should be hashed here
    await this.userRepository.update(userId, { password: newPassword });
    return await this.userRepository.findOne({ where: { id: userId } });
  }

  async deleteCurrentUserAccount(userId: string, currentUser: User): Promise<void> {
    if (currentUser.id !== userId) {
      throw new ForbiddenException('You can only delete your own account');
    }
    
    await this.userRepository.delete(userId);
  }

  // Previous implementation methods at the end to maintain compatibility
  async socialLogin(socialLoginDto: SocialLoginDto): Promise<User> {
    // Check if user already exists with this provider ID
    let user = await this.userRepository.findOne({
      where: { email: socialLoginDto.email }
    });

    if (!user) {
      // Create new user if not exists
      user = new User();
      user.email = socialLoginDto.email;
      user.name = socialLoginDto.name;
      user.isVerified = true; // Social login users are considered verified
      user.isActive = true;
      user.role = UserRole.PLANNER; // Default role for new users
      
      // Set password to a random value since they'll login via social
      user.password = Math.random().toString(36).slice(-8); // Random string
      
      if (socialLoginDto.profilePicture) {
        // In a real app, you'd save this to your file storage
      }

      user = await this.userRepository.save(user);

      // Create initial analytics record
      await this.createUserAnalytics(user.id);
    } else {
      // Update last login time
      await this.userRepository.update(user.id, {
        lastLoginAt: new Date()
      });
    }

    return user;
  }

  // Event import/export methods
  async exportEvent(exportEventDto: ExportEventDto): Promise<any> {
    // In a real application, this would fetch the event and return in the specified format
    // For now, just return a placeholder
    return {
      eventId: exportEventDto.eventId,
      format: exportEventDto.format || 'json',
      exportedAt: new Date(),
      data: {} // Would contain the actual event data in a real implementation
    };
  }

  async importEvent(userId: string, importEventDto: ImportEventDto): Promise<any> {
    // In a real application, this would parse the imported data and create an event
    // For now, just return a placeholder
    return {
      userId,
      format: importEventDto.format || 'json',
      importedAt: new Date(),
      status: 'success',
      importedData: importEventDto.eventData || {}
    };
  }
}