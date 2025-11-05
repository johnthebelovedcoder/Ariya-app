import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { Integration, IntegrationType, IntegrationStatus } from '../database/entities/integration.entity';

@Injectable()
export class IntegrationsService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Integration)
    private integrationRepository: Repository<Integration>,
  ) {}

  // Get all available integrations
  getAvailableIntegrations(): any[] {
    return [
      {
        id: IntegrationType.GOOGLE_CALENDAR,
        name: 'Google Calendar',
        description: 'Sync events with Google Calendar',
        category: 'calendar',
        requiresAuth: true,
        config: {
          scopes: ['https://www.googleapis.com/auth/calendar']
        }
      },
      {
        id: IntegrationType.OUTLOOK_CALENDAR,
        name: 'Outlook Calendar',
        description: 'Sync events with Outlook Calendar',
        category: 'calendar',
        requiresAuth: true,
        config: {
          scopes: ['Calendars.ReadWrite', 'Calendars.Read']
        }
      },
      {
        id: IntegrationType.SLACK,
        name: 'Slack',
        description: 'Send notifications to Slack',
        category: 'communication',
        requiresAuth: true,
        config: {
          scopes: ['chat:write', 'incoming-webhook']
        }
      },
      {
        id: IntegrationType.ZOOM,
        name: 'Zoom',
        description: 'Create Zoom meetings for events',
        category: 'video',
        requiresAuth: true,
        config: {
          scopes: ['meeting:write', 'user:read']
        }
      },
      {
        id: IntegrationType.MAILCHIMP,
        name: 'Mailchimp',
        description: 'Sync guest lists with Mailchimp',
        category: 'marketing',
        requiresAuth: true,
        config: {
          scopes: ['campaigns', 'lists']
        }
      },
      {
        id: IntegrationType.STRIPE,
        name: 'Stripe',
        description: 'Process payments via Stripe',
        category: 'payment',
        requiresAuth: true,
        config: {
          scopes: []
        }
      },
      {
        id: IntegrationType.PAYSTACK,
        name: 'Paystack',
        description: 'Process payments via Paystack',
        category: 'payment',
        requiresAuth: true,
        config: {
          scopes: []
        }
      }
    ];
  }

  // Get user's connected integrations
  async getUserIntegrations(userId: string): Promise<Integration[]> {
    return await this.integrationRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' }
    });
  }

  // Connect a new integration
  async connectIntegration(userId: string, integrationType: IntegrationType, credentials: any): Promise<Integration> {
    // Validate user exists
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    // Check if integration already exists for this user and type
    let integration = await this.integrationRepository.findOne({
      where: { userId, type: integrationType }
    });

    if (integration) {
      // Update existing integration
      integration.credentials = credentials;
      integration.status = IntegrationStatus.CONNECTED;
      integration.connectedAt = new Date();
      integration.lastSync = new Date();
      
      return await this.integrationRepository.save(integration);
    } else {
      // Create new integration
      integration = new Integration();
      integration.userId = userId;
      integration.type = integrationType;
      integration.status = IntegrationStatus.CONNECTED;
      integration.credentials = credentials;
      integration.metadata = { connectedAt: new Date(), verified: true };
      integration.connectedAt = new Date();
      integration.lastSync = new Date();
      
      // Link to user
      integration.user = user;
      
      return await this.integrationRepository.save(integration);
    }
  }

  // Disconnect an integration
  async disconnectIntegration(userId: string, integrationId: string): Promise<boolean> {
    const integration = await this.integrationRepository.findOne({
      where: { id: integrationId, userId }
    });

    if (!integration) {
      throw new Error('Integration not found or does not belong to user');
    }

    // Update status and disconnected timestamp
    integration.status = IntegrationStatus.DISCONNECTED;
    integration.disconnectedAt = new Date();
    
    await this.integrationRepository.save(integration);
    return true;
  }

  // Get integration status
  async getIntegrationStatus(userId: string, integrationId: string): Promise<IntegrationStatus> {
    const integration = await this.integrationRepository.findOne({
      where: { id: integrationId, userId }
    });

    if (!integration) {
      throw new Error('Integration not found or does not belong to user');
    }

    return integration.status;
  }

  // Refresh integration tokens
  async refreshIntegrationTokens(integrationId: string): Promise<boolean> {
    const integration = await this.integrationRepository.findOne({
      where: { id: integrationId }
    });

    if (!integration) {
      throw new Error('Integration not found');
    }

    // In a real implementation, this would refresh OAuth tokens
    // For now, just return success
    return true;
  }

  // Sync data from integration
  async syncIntegrationData(integrationId: string, options?: any): Promise<any> {
    const integration = await this.integrationRepository.findOne({
      where: { id: integrationId }
    });

    if (!integration) {
      throw new Error('Integration not found');
    }

    // In a real implementation, this would sync data from the integration
    // For now, returning mock data and update last sync
    integration.lastSync = new Date();
    await this.integrationRepository.save(integration);
    
    return {
      integrationId,
      lastSync: integration.lastSync,
      status: 'success',
      data: {
        events: 0,
        contacts: 0,
        messages: 0
      }
    };
  }

  // Get integration configuration for a specific service
  getIntegrationConfig(integrationType: IntegrationType): any {
    const availableIntegrations = this.getAvailableIntegrations();
    const integration = availableIntegrations.find(i => i.id === integrationType);
    return integration ? integration.config : null;
  }

  // Get calendar integrations
  getCalendarIntegrations(): any[] {
    return this.getAvailableIntegrations().filter(integration => 
      integration.category === 'calendar'
    );
  }

  // Get communication integrations
  getCommunicationIntegrations(): any[] {
    return this.getAvailableIntegrations().filter(integration => 
      integration.category === 'communication'
    );
  }

  // Get payment integrations
  getPaymentIntegrations(): any[] {
    return this.getAvailableIntegrations().filter(integration => 
      integration.category === 'payment'
    );
  }

  // Get marketing integrations
  getMarketingIntegrations(): any[] {
    return this.getAvailableIntegrations().filter(integration => 
      integration.category === 'marketing'
    );
  }
}