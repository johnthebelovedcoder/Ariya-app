import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { SecurityService } from './security.service';
import { SecurityController } from './security.controller';
import { TwoFactorGuard } from '../common/guards/two-factor.guard';
import { RolesGuard } from '../common/guards/roles.guard';

@Module({
  providers: [
    SecurityService,
    {
      provide: APP_GUARD,
      useClass: TwoFactorGuard,  // For 2FA implementation
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,     // For role-based access
    },
  ],
  controllers: [SecurityController],
  exports: [SecurityService],
})
export class SecurityModule {}