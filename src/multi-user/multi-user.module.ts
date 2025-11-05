import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../database/entities/user.entity';
import { Vendor } from '../database/entities/vendor.entity';
import { UserPermission } from '../database/entities/user-permission.entity';
import { RolePermission } from '../database/entities/role-permission.entity';
import { GuestSessionService } from '../auth/guest-session.service';
import { VendorUserService } from '../vendors/vendor-user.service';
import { GuestModule } from '../guest/guest.module';
import { RolePermissionSeederService } from '../auth/role-permission-seeder.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Vendor, UserPermission, RolePermission]),
    GuestModule,
  ],
  providers: [
    GuestSessionService,
    VendorUserService,
    RolePermissionSeederService,
  ],
  exports: [
    GuestSessionService,
    VendorUserService,
    RolePermissionSeederService,
    TypeOrmModule,
  ],
})
export class MultiUserModule {}