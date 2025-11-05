import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { EventsModule } from '../events/events.module';
import { VendorsModule } from '../vendors/vendors.module';
import { BookingsModule } from '../bookings/bookings.module';
import { PaymentsModule } from '../payments/payments.module';
import { MessagingModule } from '../messaging/messaging.module';
import { EventWebsiteModule } from '../event-website/event-website.module';
import { AdminModule } from '../admin/admin.module';
import { AiModule } from '../ai/ai.module';
import { AnalyticsModule } from '../analytics/analytics.module';
import { IntegrationsModule } from '../integrations/integrations.module';
import { SecurityModule } from '../security/security.module';
import { WebsocketModule } from '../websocket/websocket.module';
import { CustomCacheModule } from '../cache/cache.module';
import { InfrastructureModule } from '../infrastructure/infrastructure.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 5432,
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'ariya_db',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true, // In production, use migrations instead
      logging: false,
    }),
    AuthModule,
    UsersModule,
    EventsModule,
    VendorsModule,
    BookingsModule,
    PaymentsModule,
    MessagingModule,
    EventWebsiteModule,
    AdminModule,
    AiModule,
    AnalyticsModule,
    IntegrationsModule,
    SecurityModule,
    WebsocketModule,
    CustomCacheModule,
    InfrastructureModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}