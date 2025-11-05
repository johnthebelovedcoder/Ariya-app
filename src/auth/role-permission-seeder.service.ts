import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RolePermission, Permission } from '../database/entities/role-permission.entity';
import { UserRole } from '../database/entities/user.entity';

@Injectable()
export class RolePermissionSeederService implements OnModuleInit {
  constructor(
    @InjectRepository(RolePermission)
    private rolePermissionRepository: Repository<RolePermission>,
  ) {}

  async onModuleInit() {
    await this.seedDefaultPermissions();
  }

  private async seedDefaultPermissions(): Promise<void> {
    // Check if permissions already exist to avoid duplicates
    const existingPermissions = await this.rolePermissionRepository.find();
    if (existingPermissions.length > 0) {
      console.log('Role permissions already seeded, skipping...');
      return;
    }

    // Define default permissions for each role
    const defaultPermissions = [
      // Guest permissions (very limited)
      { role: UserRole.GUEST, permission: Permission.GUEST_BROWSE },
      { role: UserRole.GUEST, permission: Permission.GUEST_REGISTER },
      
      // Planner permissions
      { role: UserRole.PLANNER, permission: Permission.USER_READ },
      { role: UserRole.PLANNER, permission: Permission.EVENT_CREATE },
      { role: UserRole.PLANNER, permission: Permission.EVENT_READ },
      { role: UserRole.PLANNER, permission: Permission.EVENT_UPDATE },
      { role: UserRole.PLANNER, permission: Permission.EVENT_DELETE },
      { role: UserRole.PLANNER, permission: Permission.BOOKING_CREATE },
      { role: UserRole.PLANNER, permission: Permission.BOOKING_READ },
      { role: UserRole.PLANNER, permission: Permission.REVIEW_CREATE },
      { role: UserRole.PLANNER, permission: Permission.REVIEW_READ },
      { role: UserRole.PLANNER, permission: Permission.NOTIFICATION_READ },
      
      // Vendor permissions
      { role: UserRole.VENDOR, permission: Permission.USER_READ },
      { role: UserRole.VENDOR, permission: Permission.VENDOR_READ },
      { role: UserRole.VENDOR, permission: Permission.VENDOR_UPDATE },
      { role: UserRole.VENDOR, permission: Permission.BOOKING_READ },
      { role: UserRole.VENDOR, permission: Permission.PAYMENT_READ },
      { role: UserRole.VENDOR, permission: Permission.REVIEW_READ },
      { role: UserRole.VENDOR, permission: Permission.NOTIFICATION_READ },
      
      // Admin permissions (full access)
      { role: UserRole.ADMIN, permission: Permission.ADMIN_DASHBOARD },
      { role: UserRole.ADMIN, permission: Permission.ADMIN_USER_MANAGEMENT },
      { role: UserRole.ADMIN, permission: Permission.ADMIN_VENDOR_MANAGEMENT },
      { role: UserRole.ADMIN, permission: Permission.ADMIN_CONTENT_MODERATION },
      { role: UserRole.ADMIN, permission: Permission.ADMIN_ANALYTICS },
      { role: UserRole.ADMIN, permission: Permission.USER_READ },
      { role: UserRole.ADMIN, permission: Permission.USER_UPDATE },
      { role: UserRole.ADMIN, permission: Permission.USER_DELETE },
      { role: UserRole.ADMIN, permission: Permission.VENDOR_CREATE },
      { role: UserRole.ADMIN, permission: Permission.VENDOR_READ },
      { role: UserRole.ADMIN, permission: Permission.VENDOR_UPDATE },
      { role: UserRole.ADMIN, permission: Permission.VENDOR_DELETE },
      { role: UserRole.ADMIN, permission: Permission.BOOKING_READ },
      { role: UserRole.ADMIN, permission: Permission.BOOKING_UPDATE },
      { role: UserRole.ADMIN, permission: Permission.PAYMENT_READ },
      { role: UserRole.ADMIN, permission: Permission.REVIEW_READ },
      { role: UserRole.ADMIN, permission: Permission.EVENT_READ },
    ];

    // Insert default permissions
    for (const perm of defaultPermissions) {
      const rolePermission = new RolePermission();
      rolePermission.role = perm.role;
      rolePermission.permission = perm.permission;
      rolePermission.isActive = true;
      
      await this.rolePermissionRepository.save(rolePermission);
    }

    console.log(`Seeded ${defaultPermissions.length} default role permissions`);
  }
}