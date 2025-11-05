import { SetMetadata } from '@nestjs/common';
import { Permission } from '../../database/entities/role-permission.entity';

export const Permissions = (...permissions: Permission[]) => 
  SetMetadata('permissions', permissions);