import { DataSource } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { Event } from '../database/entities/event.entity';
import { Vendor } from '../database/entities/vendor.entity';
import { Booking } from '../database/entities/booking.entity';
import { Message } from '../database/entities/message.entity';
import { EventWebsite } from '../database/entities/event-website.entity';
import { Guest } from '../database/entities/guest.entity';
import { Payment } from '../database/entities/payment.entity';
import { Review } from '../database/entities/review.entity';
import { SeatingArrangement } from '../database/entities/seating-arrangement.entity';
import { BudgetItem } from '../database/entities/budget-item.entity';
import { EventChecklistItem } from '../database/entities/event-checklist-item.entity';
import { PortfolioItem } from '../database/entities/portfolio-item.entity';
import { VendorAvailability } from '../database/entities/vendor-availability.entity';
import { EventTemplate } from '../database/entities/event-template.entity';
import { UserAnalytics } from '../database/entities/user-analytics.entity';
import { ModerationLog } from '../database/entities/moderation-log.entity';
import { TransactionFee } from '../database/entities/transaction-fee.entity';
import { Subscription } from '../database/entities/subscription.entity';
import { UserActivityLog } from '../database/entities/user-activity-log.entity';
import { VendorAnalytics } from '../database/entities/vendor-analytics.entity';
import { RegistryItem } from '../database/entities/registry-item.entity';
import { RegistryContribution } from '../database/entities/registry-contribution.entity';
import { Notification } from '../database/entities/notification.entity';
import { UserPermission } from '../database/entities/user-permission.entity';
import { RolePermission } from '../database/entities/role-permission.entity';
import { GuestGroup } from '../database/entities/guest-group.entity';
import { GuestTag } from '../database/entities/guest-tag.entity';
import { Integration } from '../database/entities/integration.entity';
import { VerificationToken } from '../auth/entities/verification-token.entity';
import { Payout } from '../database/entities/payout.entity';
import { ListingPurchase } from '../database/entities/listing-purchase.entity';
import { Conversation } from '../database/entities/conversation.entity';
import { Registry } from '../database/entities/registry.entity';

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'your-db-password',
  database: process.env.DB_NAME || 'ariya_dev',
  synchronize: process.env.NODE_ENV !== 'production',
  logging: false,
  entities: [
    User, Event, Vendor, Booking, Message, EventWebsite, Guest, Payment, Review,
    SeatingArrangement, BudgetItem, EventChecklistItem, PortfolioItem, VendorAvailability,
    EventTemplate, UserAnalytics, ModerationLog, TransactionFee, Subscription,
    UserActivityLog, VendorAnalytics, RegistryItem, RegistryContribution, Notification,
    UserPermission, RolePermission, GuestGroup, GuestTag, Integration, VerificationToken,
    Payout, ListingPurchase, Conversation, Registry
  ],
  migrations: [__dirname + '/dist/migrations/*.js'],
  subscribers: [],
});