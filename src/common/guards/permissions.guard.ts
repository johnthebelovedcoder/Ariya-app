import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { Permission } from '../../database/entities/role-permission.entity';
import { UserPermission } from '../../database/entities/user-permission.entity';
import { RolePermission } from '../../database/entities/role-permission.entity';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserPermission)
    private userPermissionRepository: Repository<UserPermission>,
    @InjectRepository(RolePermission)
    private rolePermissionRepository: Repository<RolePermission>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Get required permissions from decorator
    const requiredPermissions = this.reflector.getAllAndOverride<Permission[]>( 'permissions', [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (!requiredPermissions) {
      return true; // If no permissions required, allow access
    }

    const { user } = context.switchToHttp().getRequest();
    if (!user) {
      return false; // No user in request, deny access
    }

    // Check if user has the required permissions
    return this.hasPermission(user.id, requiredPermissions);
  }

  private async hasPermission(userId: string, requiredPermissions: Permission[]): Promise<boolean> {
    // Get user with role
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: ['id', 'role', 'isGuest']
    });

    if (!user) {
      return false;
    }

    // For guest users, check if they have guest-specific permissions
    if (user.isGuest) {
      // Only allow guest-specific permissions for guest users
      const guestPermissions = requiredPermissions.every(perm => 
        perm === Permission.GUEST_BROWSE || perm === Permission.GUEST_REGISTER
      );
      return guestPermissions;
    }

    // Check user-specific permissions first
    const userPermissions = await this.userPermissionRepository.find({
      where: {
        userId: userId,
        isActive: true,
        // Check if permission hasn't expired or expiration date is in the future
        expiresAt: null,
      },
      select: ['permission'],
    });

    const userPermissionValues = userPermissions.map(up => up.permission);

    // Check if all required permissions are in user-specific permissions
    const hasUserPermissions = requiredPermissions.every(perm => 
      userPermissionValues.includes(perm)
    );

    if (hasUserPermissions) {
      return true;
    }

    // If not in user permissions, check role-based permissions
    const rolePermissions = await this.rolePermissionRepository.find({
      where: {
        role: user.role,
        isActive: true,
      },
      select: ['permission'],
    });

    const rolePermissionValues = rolePermissions.map(rp => rp.permission);

    // Check if all required permissions are in role-based permissions
    return requiredPermissions.every(perm => 
      rolePermissionValues.includes(perm)
    );
  }
}