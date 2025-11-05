import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IntegrationsService } from './integrations.service';
import { IntegrationsController } from './integrations.controller';
import { User } from '../database/entities/user.entity';
import { Integration } from '../database/entities/integration.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Integration])],
  providers: [IntegrationsService],
  controllers: [IntegrationsController],
})
export class IntegrationsModule {}