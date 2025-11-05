import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { GuestService } from './guest.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Guest')
@Controller('api/v1/guest')
export class GuestController {
  constructor(private readonly guestService: GuestService) {}

  @Post()
  @ApiOperation({ summary: 'Add guest to event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        eventId: { type: 'string' },
        name: { type: 'string' },
        email: { type: 'string', format: 'email' },
        phone: { type: 'string' },
        rsvpStatus: { type: 'string', enum: ['pending', 'confirmed', 'declined'] },
        guestType: { type: 'string', enum: ['adult', 'child'] },
        dietaryRestrictions: { type: 'array', items: { type: 'string' } }
      }
    }
  })
  @ApiResponse({ status: 201, description: 'Guest added successfully' })
  async addGuest(@Body() body: any) {
    return await this.guestService.addGuest(body.eventId, body);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get guest details' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Guest ID' })
  @ApiResponse({ status: 200, description: 'Guest details retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Guest not found' })
  async getGuest(@Param('id') id: string) {
    return await this.guestService.getGuest(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update guest information' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Guest ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        email: { type: 'string', format: 'email' },
        phone: { type: 'string' },
        rsvpStatus: { type: 'string', enum: ['pending', 'confirmed', 'declined'] },
        dietaryRestrictions: { type: 'array', items: { type: 'string' } }
      }
    }
  })
  @ApiResponse({ status: 200, description: 'Guest updated successfully' })
  @ApiResponse({ status: 404, description: 'Guest not found' })
  async updateGuest(@Param('id') id: string, @Body() body: any) {
    return await this.guestService.updateGuest(id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove guest from event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Guest ID' })
  @ApiResponse({ status: 200, description: 'Guest removed successfully' })
  @ApiResponse({ status: 404, description: 'Guest not found' })
  async removeGuest(@Param('id') id: string) {
    return await this.guestService.removeGuest(id);
  }

  @Get('event/:eventId')
  @ApiOperation({ summary: 'Get all guests for an event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiQuery({ name: 'rsvpStatus', required: false, enum: ['pending', 'confirmed', 'declined'] })
  @ApiQuery({ name: 'guestType', required: false, enum: ['adult', 'child'] })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Guests retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Event not found' })
  async getEventGuests(
    @Param('eventId') eventId: string,
    @Query('rsvpStatus') rsvpStatus?: string,
    @Query('guestType') guestType?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number
  ) {
    const options = {
      rsvpStatus,
      guestType,
      page: page ? Number(page) : 1,
      limit: limit ? Math.min(Number(limit), 50) : 20
    };
    return await this.guestService.getEventGuests(eventId, options);
  }
}