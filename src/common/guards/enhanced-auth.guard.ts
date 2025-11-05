import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../../database/entities/user.entity';
import { Permission } from '../../database/entities/role-permission.entity';
import { UserPermission } from '../../database/entities/user-permission.entity';
import { RolePermission } from '../../database/entities/role-permission.entity';

@Injectable()
export class EnhancedAuthGuard implements CanActivate {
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
    // Check if guest access is allowed
    const allowGuest = this.reflector.getAllAndOverride<boolean>('allowGuest', [
      context.getHandler(),
      context.getClass(),
    ]);

    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    const requiredPermissions = this.reflector.getAllAndOverride<Permission[]>('permissions', [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // If no user and guest access allowed, proceed
    if (!user && allowGuest) {
      return true;
    }

    // If no user and guest not allowed, deny access
    if (!user) {
      return false;
    }

    // Check if user is active and not suspended
    if (!user.isActive || user.isSuspended) {
      return false;
    }

    // If user is a guest but guest access not allowed, deny access
    if (user.isGuest && !allowGuest) {
      return false;
    }

    // If user is a guest and guest access is allowed, check guest permissions
    if (user.isGuest && allowGuest) {
      const guestPermissions = requiredPermissions || [];
      return guestPermissions.every(perm => 
        perm === Permission.GUEST_BROWSE || perm === Permission.GUEST_REGISTER
      );
    }

    // If specific roles are required, check if user has one of them
    if (requiredRoles && requiredRoles.length > 0) {
      if (!requiredRoles.includes(user.role)) {
        return false;
      }
    }

    // If specific permissions are required, check if user has them
    if (requiredPermissions && requiredPermissions.length > 0) {
      const hasPermission = await this.checkUserPermissions(user.id, requiredPermissions);
      if (!hasPermission) {
        return false;
      }
    }

    // If we got here, the user is authorized
    return true;
  }

  private async checkUserPermissions(userId: string, requiredPermissions: Permission[]): Promise<boolean> {
    // Get user-specific permissions
    const userPermissions = await this.userPermissionRepository.find({
      where: {
        userId: userId,
        isActive: true,
        expiresAt: null, // Not expired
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
    const userWithRole = await this.userRepository.findOne({
      where: { id: userId },
      select: ['role'],
    });

    if (!userWithRole) {
      return false;
    }

    const rolePermissions = await this.rolePermissionRepository.find({
      where: {
        role: userWithRole.role,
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