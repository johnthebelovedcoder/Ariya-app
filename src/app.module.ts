import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { EventsModule } from './events/events.module';
import { VendorsModule } from './vendors/vendors.module';
import { BookingsModule } from './bookings/bookings.module';
import { MessagingModule } from './messaging/messaging.module';
import { EventWebsiteModule } from './event-website/event-website.module';
import { AiModule } from './ai/ai.module';
import { PaymentsModule } from './payments/payments.module';
import { AdminModule } from './admin/admin.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ReviewsModule } from './reviews/reviews.module';
import { GuestModule } from './guest/guest.module';
import { InquiriesModule } from './inquiries/inquiries.module';
import { RegistryModule } from './registry/registry.module';
import { MessagesModule } from './messages/messages.module';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app/app.controller';
import { HealthCheckService } from './app/health-check.service';
import { User } from './database/entities/user.entity';
import { Event } from './database/entities/event.entity';
import { Vendor } from './database/entities/vendor.entity';
import { Booking } from './database/entities/booking.entity';
import { Message } from './database/entities/message.entity';
import { EventWebsite } from './database/entities/event-website.entity';
import { Guest } from './database/entities/guest.entity';
import { Payment } from './database/entities/payment.entity';
import { Review } from './database/entities/review.entity';
import { SeatingArrangement } from './database/entities/seating-arrangement.entity';
import { BudgetItem } from './database/entities/budget-item.entity';
import { EventChecklistItem } from './database/entities/event-checklist-item.entity';
import { PortfolioItem } from './database/entities/portfolio-item.entity';
import { VendorAvailability } from './database/entities/vendor-availability.entity';
import { EventTemplate } from './database/entities/event-template.entity';
import { UserAnalytics } from './database/entities/user-analytics.entity';
import { ModerationLog } from './database/entities/moderation-log.entity';
import { TransactionFee } from './database/entities/transaction-fee.entity';
import { Subscription } from './database/entities/subscription.entity';
import { UserActivityLog } from './database/entities/user-activity-log.entity';
import { VendorAnalytics } from './database/entities/vendor-analytics.entity';
import { RegistryItem } from './database/entities/registry-item.entity';
import { RegistryContribution } from './database/entities/registry-contribution.entity';
import { Registry } from './database/entities/registry.entity';
import { Notification } from './database/entities/notification.entity';
import { UserPermission } from './database/entities/user-permission.entity';
import { RolePermission } from './database/entities/role-permission.entity';
import { GuestGroup } from './database/entities/guest-group.entity';
import { GuestTag } from './database/entities/guest-tag.entity';
import { Integration } from './database/entities/integration.entity';
import { VerificationToken } from './auth/entities/verification-token.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 5432,
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'your-db-password',
      database: process.env.DB_NAME || 'ariya_dev',
      entities: [
        User, Event, Vendor, Booking, Message, EventWebsite, Guest, Payment, Review,
        SeatingArrangement, BudgetItem, EventChecklistItem, PortfolioItem, VendorAvailability,
        EventTemplate, UserAnalytics, ModerationLog, TransactionFee, Subscription,
        UserActivityLog, VendorAnalytics, RegistryItem, RegistryContribution, Notification,
        UserPermission, RolePermission, GuestGroup, GuestTag, Integration, VerificationToken,
        Registry
      ],
      synchronize: process.env.NODE_ENV !== 'production', // Auto-create database schema (disable in production!)
      migrations: ['dist/migrations/*.js'],
      autoLoadEntities: true,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    }),
    TypeOrmModule.forFeature([
      User, Event, Vendor, Booking, Guest, Message, EventWebsite, Payment, Review,
      UserAnalytics, ModerationLog, TransactionFee, Subscription, UserActivityLog, 
      VendorAnalytics, Notification, Integration
    ]), // Needed for OwnershipGuard
    AuthModule,
    UsersModule,
    EventsModule,
    VendorsModule,
    BookingsModule,
    MessagingModule,
    EventWebsiteModule,
    AiModule,
    PaymentsModule,
    NotificationsModule,
    ReviewsModule,
    AdminModule,
    GuestModule,
    InquiriesModule,
    RegistryModule,
    MessagesModule,
  ],
  controllers: [AppController],
  providers: [HealthCheckService],
})
export class AppModule {}