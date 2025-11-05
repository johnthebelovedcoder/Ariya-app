import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GuestSessionService } from '../../auth/guest-session.service';

@Injectable()
export class GuestGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private guestSessionService: GuestSessionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const isGuestAllowed = this.reflector.getAllAndOverride<boolean>('allowGuest', [
      context.getHandler(),
      context.getClass(),
    ]);

    // If guest access is explicitly allowed
    if (isGuestAllowed) {
      // Initialize guest user if needed
      if (!request.user) {
        const sessionId = request.headers['x-guest-session'] || request.session?.id;
        if (sessionId) {
          request.user = await this.guestSessionService.getOrCreateGuestUser(sessionId);
        }
      }
      return true;
    }

    // If guest access is not allowed, ensure user is authenticated and not a guest
    if (!request.user) {
      return false;
    }

    // If user is a guest but guest access is not allowed, deny access
    if (request.user.isGuest) {
      return false;
    }

    return true;
  }
}