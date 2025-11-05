import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { IntegrationsService } from './integrations.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Request } from 'express';
import { IntegrationType, IntegrationStatus } from '../database/entities/integration.entity';
import { UserRole } from '../database/entities/user.entity';

@Controller('integrations')
export class IntegrationsController {
  constructor(private readonly integrationsService: IntegrationsService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getAvailableIntegrations() {
    return this.integrationsService.getAvailableIntegrations();
  }

  @Get('user')
  @UseGuards(JwtAuthGuard)
  async getUserIntegrations(@Req() req: Request) {
    const userId = req.user?.id;
    return await this.integrationsService.getUserIntegrations(userId);
  }

  @Get(':type/redirect-url')
  @UseGuards(JwtAuthGuard)
  async getIntegrationRedirectUrl(@Param('type') type: string) {
    // Validate integration type
    const validTypes = Object.values(IntegrationType);
    if (!validTypes.includes(type as IntegrationType)) {
      throw new Error(`Invalid integration type. Valid types: ${validTypes.join(', ')}`);
    }
    
    // Generate the OAuth redirect URL for the specific integration
    // This would be different for each service
    switch (type) {
      case IntegrationType.GOOGLE_CALENDAR:
        return {
          url: `https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.GOOGLE_CLIENT_ID}&redirect_uri=${process.env.GOOGLE_REDIRECT_URI}&response_type=code&scope=https://www.googleapis.com/auth/calendar&access_type=offline&prompt=consent`
        };
      case IntegrationType.OUTLOOK_CALENDAR:
        return {
          url: `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=${process.env.OUTLOOK_CLIENT_ID}&response_type=code&redirect_uri=${process.env.OUTLOOK_REDIRECT_URI}&response_mode=query&scope=https://graph.microsoft.com/Calendars.ReadWrite&state=12345`
        };
      default:
        return {
          error: `Redirect URL generation not implemented for ${type}`
        };
    }
  }

  @Post(':type/connect')
  @UseGuards(JwtAuthGuard)
  async connectIntegration(
    @Req() req: Request,
    @Param('type') type: string,
    @Body() body: { code?: string; token?: string; credentials?: any }
  ) {
    const userId = req.user?.id;
    
    // Validate integration type
    const validTypes = Object.values(IntegrationType);
    if (!validTypes.includes(type as IntegrationType)) {
      throw new Error(`Invalid integration type. Valid types: ${validTypes.join(', ')}`);
    }
    
    // For OAuth integrations, the body should contain the authorization code
    // For API key integrations, the body should contain the credentials
    const credentials = body.credentials || { auth_code: body.code, token: body.token };
    
    return await this.integrationsService.connectIntegration(userId, type as IntegrationType, credentials);
  }

  @Post(':id/disconnect')
  @UseGuards(JwtAuthGuard)
  async disconnectIntegration(@Req() req: Request, @Param('id') id: string) {
    const userId = req.user?.id;
    const success = await this.integrationsService.disconnectIntegration(userId, id);
    
    return { success, message: success ? 'Integration disconnected successfully' : 'Failed to disconnect integration' };
  }

  @Get(':id/status')
  @UseGuards(JwtAuthGuard)
  async getIntegrationStatus(@Req() req: Request, @Param('id') id: string) {
    const userId = req.user?.id;
    const status = await this.integrationsService.getIntegrationStatus(userId, id);
    
    return { id, status };
  }

  @Post(':id/refresh')
  @UseGuards(JwtAuthGuard)
  async refreshIntegrationTokens(@Param('id') id: string) {
    const success = await this.integrationsService.refreshIntegrationTokens(id);
    
    return { success, message: success ? 'Tokens refreshed successfully' : 'Failed to refresh tokens' };
  }

  @Post(':id/sync')
  @UseGuards(JwtAuthGuard)
  async syncIntegrationData(
    @Param('id') id: string,
    @Body() options?: any
  ) {
    return await this.integrationsService.syncIntegrationData(id, options);
  }

  @Get('categories/:category')
  @UseGuards(JwtAuthGuard)
  async getIntegrationsByCategory(@Param('category') category: string) {
    switch (category.toLowerCase()) {
      case 'calendar':
        return this.integrationsService.getCalendarIntegrations();
      case 'communication':
        return this.integrationsService.getCommunicationIntegrations();
      case 'payment':
        return this.integrationsService.getPaymentIntegrations();
      case 'marketing':
        return this.integrationsService.getMarketingIntegrations();
      default:
        return this.integrationsService.getAvailableIntegrations();
    }
  }

  // Admin endpoints for managing integrations platform-wide
  @Get('admin/stats')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async getIntegrationStats() {
    const allIntegrations = this.integrationsService.getAvailableIntegrations();
    const calendarIntegrations = this.integrationsService.getCalendarIntegrations();
    const communicationIntegrations = this.integrationsService.getCommunicationIntegrations();
    const paymentIntegrations = this.integrationsService.getPaymentIntegrations();
    const marketingIntegrations = this.integrationsService.getMarketingIntegrations();
    
    return {
      totalIntegrations: allIntegrations.length,
      categories: {
        calendar: calendarIntegrations.length,
        communication: communicationIntegrations.length,
        payment: paymentIntegrations.length,
        marketing: marketingIntegrations.length
      },
      integrations: allIntegrations
    };
  }
}