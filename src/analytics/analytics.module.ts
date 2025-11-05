import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { User } from '../database/entities/user.entity';
import { Event } from '../database/entities/event.entity';
import { Vendor } from '../database/entities/vendor.entity';
import { Booking } from '../database/entities/booking.entity';
import { Payment } from '../database/entities/payment.entity';
import { UserAnalytics } from '../database/entities/user-analytics.entity';
import { VendorAnalytics } from '../database/entities/vendor-analytics.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Event, Vendor, Booking, Payment, UserAnalytics, VendorAnalytics])],
  providers: [AnalyticsService],
  controllers: [AnalyticsController],
})
export class AnalyticsModule {}