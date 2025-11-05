import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '../database/entities/notification.entity';
import { User } from '../database/entities/user.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(createNotificationDto: CreateNotificationDto): Promise<Notification> {
    // Check if user exists
    const user = await this.userRepository.findOne({ where: { id: createNotificationDto.userId } });
    if (!user) {
      throw new Error('User not found');
    }

    // Create the notification
    const notification = new Notification();
    notification.type = createNotificationDto.type;
    notification.title = createNotificationDto.title;
    notification.message = createNotificationDto.message;
    notification.data = createNotificationDto.data;
    notification.actionUrl = createNotificationDto.actionUrl;
    notification.user = user;
    notification.userId = createNotificationDto.userId;

    return await this.notificationRepository.save(notification);
  }

  async findAll(userId: string): Promise<Notification[]> {
    return await this.notificationRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' }
    });
  }

  async findUnread(userId: string): Promise<Notification[]> {
    return await this.notificationRepository.find({
      where: { userId, isRead: false },
      order: { createdAt: 'DESC' }
    });
  }

  async findOne(id: string, userId: string): Promise<Notification> {
    return await this.notificationRepository.findOne({
      where: { id, userId }
    });
  }

  async updateReadStatus(id: string, userId: string, isRead: boolean = true): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id, userId }
    });

    if (!notification) {
      throw new Error('Notification not found');
    }

    notification.isRead = isRead;
    if (isRead) {
      notification.readAt = new Date();
    }

    return await this.notificationRepository.save(notification);
  }

  async markAsRead(id: string, userId: string): Promise<Notification> {
    return await this.updateReadStatus(id, userId, true);
  }

  async markAsUnread(id: string, userId: string): Promise<Notification> {
    return await this.updateReadStatus(id, userId, false);
  }

  async getUnreadCount(userId: string): Promise<number> {
    return await this.notificationRepository.count({
      where: { userId, isRead: false }
    });
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.notificationRepository.delete({ id, userId });
  }
}