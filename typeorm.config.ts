import { DataSource } from 'typeorm';
import { User } from './src/database/entities/user.entity';
import { Event } from './src/database/entities/event.entity';
import { Vendor } from './src/database/entities/vendor.entity';
import { Booking } from './src/database/entities/booking.entity';
import { Message } from './src/database/entities/message.entity';
import { EventWebsite } from './src/database/entities/event-website.entity';
import { Guest } from './src/database/entities/guest.entity';
import { Payment } from './src/database/entities/payment.entity';
import { Review } from './src/database/entities/review.entity';
import { SeatingArrangement } from './src/database/entities/seating-arrangement.entity';
import { BudgetItem } from './src/database/entities/budget-item.entity';
import { EventChecklistItem } from './src/database/entities/event-checklist-item.entity';
import { PortfolioItem } from './src/database/entities/portfolio-item.entity';
import { VendorAvailability } from './src/database/entities/vendor-availability.entity';
import { EventTemplate } from './src/database/entities/event-template.entity';
import { UserAnalytics } from './src/database/entities/user-analytics.entity';
import { ModerationLog } from './src/database/entities/moderation-log.entity';
import { TransactionFee } from './src/database/entities/transaction-fee.entity';
import { Subscription } from './src/database/entities/subscription.entity';
import { UserActivityLog } from './src/database/entities/user-activity-log.entity';
import { VendorAnalytics } from './src/database/entities/vendor-analytics.entity';
import { RegistryItem } from './src/database/entities/registry-item.entity';
import { RegistryContribution } from './src/database/entities/registry-contribution.entity';
import { Notification } from './src/database/entities/notification.entity';
import { UserPermission } from './src/database/entities/user-permission.entity';
import { RolePermission } from './src/database/entities/role-permission.entity';
import { GuestGroup } from './src/database/entities/guest-group.entity';
import { GuestTag } from './src/database/entities/guest-tag.entity';
import { Integration } from './src/database/entities/integration.entity';
import { VerificationToken } from './src/auth/entities/verification-token.entity';
import { Payout } from './src/database/entities/payout.entity';
import { ListingPurchase } from './src/database/entities/listing-purchase.entity';
import { Conversation } from './src/database/entities/conversation.entity';
import { Registry } from './src/database/entities/registry.entity';

export default new DataSource({
  type: 'sqlite',
  database: './ariya_app.db',
  synchronize: true, // Temporarily set to true to allow auto-sync for first run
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