import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';

@Injectable()
export class UserRoleMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    // Extract user ID from JWT token or session
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (token) {
      try {
        // In a real implementation, you'd verify the JWT here
        // For now, we'll assume the user ID is stored in the decoded token
        // This is typically handled by the JWT strategy
        
        // Add user role to request object if user exists
        if (req['user'] && req['user'].id) {
          const user = await this.userRepository.findOne({
            where: { id: req['user'].id },
            select: ['id', 'role', 'isGuest', 'isActive', 'isSuspended'],
          });
          
          if (user) {
            req['userRole'] = user.role;
            req['isGuest'] = user.isGuest;
            req['isActive'] = user.isActive;
            req['isSuspended'] = user.isSuspended;
          }
        }
      } catch (error) {
        // If there's an error getting user info, continue without user role info
        console.error('Error getting user role:', error.message);
      }
    }
    
    next();
  }
}