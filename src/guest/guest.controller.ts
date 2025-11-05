import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { GuestSessionService } from '../auth/guest-session.service';
import { GuestGuard } from '../common/guards/guest.guard';
import { AllowGuest } from '../common/decorators/guest.decorator';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Guest')
@Controller('guest')
export class GuestController {
  constructor(private readonly guestSessionService: GuestSessionService) {}

  @Post('session')
  @ApiOperation({ summary: 'Create or get guest session' })
  @AllowGuest()
  @UseGuards(GuestGuard)
  async createGuestSession(@Body() body: { sessionId?: string }) {
    const guestUser = await this.guestSessionService.getOrCreateGuestUser(
      body.sessionId || `guest-${Date.now()}`
    );
    return {
      userId: guestUser.id,
      sessionId: guestUser.guestSessionId,
      role: guestUser.role,
      message: 'Guest session created/updated successfully'
    };
  }

  @Get('features')
  @ApiOperation({ summary: 'Get features available to guests' })
  @AllowGuest()
  @UseGuards(GuestGuard)
  @ApiResponse({ status: 200, description: 'Guest features retrieved successfully' })
  async getGuestFeatures() {
    return {
      browseVendors: true,
      viewPublicEvents: true,
      registerAccount: true,
      limitedActions: ['Cannot create events', 'Cannot make bookings', 'Cannot send messages'],
      message: 'Features available to guests'
    };
  }
}