import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { Payment } from '../database/entities/payment.entity';
import { Booking } from '../database/entities/booking.entity';
import { User } from '../database/entities/user.entity';
import { Vendor } from '../database/entities/vendor.entity';
import { Payout } from '../database/entities/payout.entity';
import { ListingPurchase } from '../database/entities/listing-purchase.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Payment, Booking, User, Vendor, Payout, ListingPurchase])],
  providers: [PaymentsService],
  controllers: [PaymentsController],
  exports: [PaymentsService],
})
export class PaymentsModule {}