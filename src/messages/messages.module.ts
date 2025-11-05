import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';
import { User } from '../database/entities/user.entity';
import { Event } from '../database/entities/event.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Event])
  ],
  controllers: [MessagesController],
  providers: [MessagesService],
  exports: [MessagesService]
})
export class MessagesModule {}