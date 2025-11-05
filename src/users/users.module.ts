import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserService } from './users.service';
import { UsersController } from './users.controller';
import { User } from '../database/entities/user.entity';
import { EventTemplate } from '../database/entities/event-template.entity';
import { UserAnalytics } from '../database/entities/user-analytics.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, EventTemplate, UserAnalytics])],
  providers: [UserService],
  controllers: [UsersController],
  exports: [UserService],
})
export class UsersModule {}