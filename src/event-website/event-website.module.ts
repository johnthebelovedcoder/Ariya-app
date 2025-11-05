import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventWebsiteController } from './event-website.controller';
import { EventWebsiteService } from './event-website.service';
import { User } from '../database/entities/user.entity';
import { Event } from '../database/entities/event.entity';
import { EventWebsite } from '../database/entities/event-website.entity';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Guest } from '../database/entities/guest.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Event, EventWebsite, Guest]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { expiresIn: '60m' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [EventWebsiteController],
  providers: [EventWebsiteService],
  exports: [EventWebsiteService]
})
export class EventWebsiteModule {}