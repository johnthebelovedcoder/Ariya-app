import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';
import { Event } from '../database/entities/event.entity';
import { User } from '../database/entities/user.entity';
import { SeatingArrangement } from '../database/entities/seating-arrangement.entity';
import { BudgetItem } from '../database/entities/budget-item.entity';
import { EventChecklistItem } from '../database/entities/event-checklist-item.entity';
import { Guest } from '../database/entities/guest.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Event, User, SeatingArrangement, BudgetItem, EventChecklistItem, Guest])],
  providers: [EventsService],
  controllers: [EventsController],
  exports: [EventsService],
})
export class EventsModule {}