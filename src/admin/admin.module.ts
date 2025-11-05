import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { User } from '../database/entities/user.entity';
import { Vendor } from '../database/entities/vendor.entity';
import { Booking } from '../database/entities/booking.entity';
import { Payment } from '../database/entities/payment.entity';
import { Event } from '../database/entities/event.entity';
import { ModerationLog } from '../database/entities/moderation-log.entity';
import { TransactionFee } from '../database/entities/transaction-fee.entity';
import { Subscription } from '../database/entities/subscription.entity';
import { UserActivityLog } from '../database/entities/user-activity-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Vendor, Booking, Payment, Event, ModerationLog, TransactionFee, Subscription, UserActivityLog])],
  providers: [AdminService],
  controllers: [AdminController],
  exports: [AdminService],
})
export class AdminModule {}