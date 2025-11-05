import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Req } from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto, UpdateEventDto } from './dto/event.dto';
import { 
  CreateSeatingArrangementDto, 
  UpdateSeatingArrangementDto, 
  CreateBudgetItemDto, 
  UpdateBudgetItemDto,
  AssignGuestToSeatDto,
  CreateEventChecklistItemDto,
  UpdateEventChecklistItemDto,
  BulkUpdateChecklistItemsDto
} from './dto/advanced-event.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Request } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { User } from '../database/entities/user.entity';

@ApiTags('Events')
@Controller('api/v1/events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({ type: CreateEventDto })
  @ApiResponse({ status: 201, description: 'Event created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(@Req() req: Request, @Body() createEventDto: CreateEventDto) {
    const userId = req.user?.id; // Assuming user object is attached by JWT guard
    return await this.eventsService.create(userId, createEventDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all events' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiResponse({ status: 200, description: 'Return all events' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll(@Req() req: Request) {
    const user = req.user as User;
    return await this.eventsService.findAll(user);
  }

  @Get('my-events')
  @ApiOperation({ summary: 'Get events for current user' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiResponse({ status: 200, description: 'Return events for current user' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findByUser(@Req() req: Request) {
    const userId = req.user?.id;
    return await this.eventsService.findByUser(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get event by ID' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Return event details' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Event not found' })
  async findOne(@Param('id') id: string, @Req() req: Request) {
    const user = req.user as User;
    return await this.eventsService.findOne(id, user);
  }

  @Get('search/:searchTerm')
  @ApiOperation({ summary: 'Search events by term' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'searchTerm', description: 'Search term' })
  @ApiResponse({ status: 200, description: 'Return matching events' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async search(@Param('searchTerm') searchTerm: string, @Req() req: Request) {
    const user = req.user as User;
    // For search, we might want to implement role-based filtering as well
    return await this.eventsService.search(searchTerm, user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update event by ID' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiBody({ type: UpdateEventDto })
  @ApiResponse({ status: 200, description: 'Event updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Event not found' })
  async update(@Param('id') id: string, @Body() updateEventDto: UpdateEventDto, @Req() req: Request) {
    const user = req.user as User;
    return await this.eventsService.update(id, updateEventDto, user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete event by ID' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Event deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Event not found' })
  async remove(@Param('id') id: string, @Req() req: Request) {
    const user = req.user as User;
    return await this.eventsService.remove(id, user);
  }

  // Seating arrangement endpoints
  @Post(':eventId/seating')
  @ApiOperation({ summary: 'Create seating arrangement for event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiBody({ type: CreateSeatingArrangementDto })
  @ApiResponse({ status: 201, description: 'Seating arrangement created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createSeatingArrangement(
    @Req() req: Request,
    @Param('eventId') eventId: string,
    @Body() createSeatingDto: CreateSeatingArrangementDto
  ) {
    // Verify that the current user owns the event
    const event = await this.eventsService['eventRepository'].findOne({ where: { id: eventId } });
    if (!event || event.userId !== req.user?.id) {
      throw new Error('Unauthorized to manage seating for this event');
    }
    
    return await this.eventsService.createSeatingArrangement(eventId, createSeatingDto);
  }

  @Get(':eventId/seating')
  @ApiOperation({ summary: 'Get seating arrangements for event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Return seating arrangements' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getSeatingArrangements(@Param('eventId') eventId: string) {
    return await this.eventsService.getSeatingArrangements(eventId);
  }

  @Get('seating/:id')
  @ApiOperation({ summary: 'Get seating arrangement by ID' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Seating arrangement ID' })
  @ApiResponse({ status: 200, description: 'Return seating arrangement' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Seating arrangement not found' })
  async getSeatingArrangement(@Param('id') id: string) {
    return await this.eventsService.getSeatingArrangement(id);
  }

  @Patch('seating/:id')
  @ApiOperation({ summary: 'Update seating arrangement by ID' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Seating arrangement ID' })
  @ApiBody({ type: UpdateSeatingArrangementDto })
  @ApiResponse({ status: 200, description: 'Seating arrangement updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Seating arrangement not found' })
  async updateSeatingArrangement(
    @Param('id') id: string,
    @Body() updateSeatingDto: UpdateSeatingArrangementDto
  ) {
    return await this.eventsService.updateSeatingArrangement(id, updateSeatingDto);
  }

  @Delete('seating/:id')
  @ApiOperation({ summary: 'Delete seating arrangement by ID' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Seating arrangement ID' })
  @ApiResponse({ status: 200, description: 'Seating arrangement deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Seating arrangement not found' })
  async deleteSeatingArrangement(@Param('id') id: string) {
    return await this.eventsService.deleteSeatingArrangement(id);
  }

  @Post('seating/assign-guest')
  @ApiOperation({ summary: 'Assign guest to a seat' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({ type: AssignGuestToSeatDto })
  @ApiResponse({ status: 200, description: 'Guest assigned to seat successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async assignGuestToSeat(@Body() assignDto: AssignGuestToSeatDto) {
    return await this.eventsService.assignGuestToSeat(assignDto);
  }

  @Get(':eventId/seating-chart')
  @ApiOperation({ summary: 'Generate seating chart for event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Return seating chart' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async generateSeatingChart(@Param('eventId') eventId: string) {
    return await this.eventsService.generateSeatingChart(eventId);
  }

  // Budget tracking endpoints
  @Post(':eventId/budget')
  @ApiOperation({ summary: 'Create budget item for event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiBody({ type: CreateBudgetItemDto })
  @ApiResponse({ status: 201, description: 'Budget item created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createBudgetItem(
    @Req() req: Request,
    @Param('eventId') eventId: string,
    @Body() createBudgetItemDto: CreateBudgetItemDto
  ) {
    // Verify that the current user owns the event
    const event = await this.eventsService['eventRepository'].findOne({ where: { id: eventId } });
    if (!event || event.userId !== req.user?.id) {
      throw new Error('Unauthorized to manage budget for this event');
    }
    
    return await this.eventsService.createBudgetItem(eventId, createBudgetItemDto);
  }

  @Get(':eventId/budget')
  @ApiOperation({ summary: 'Get budget items for event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Return budget items' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getBudgetItems(@Param('eventId') eventId: string) {
    return await this.eventsService.getBudgetItems(eventId);
  }

  @Get('budget/:id')
  @ApiOperation({ summary: 'Get budget item by ID' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Budget item ID' })
  @ApiResponse({ status: 200, description: 'Return budget item' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Budget item not found' })
  async getBudgetItem(@Param('id') id: string) {
    return await this.eventsService.getBudgetItem(id);
  }

  @Patch('budget/:id')
  @ApiOperation({ summary: 'Update budget item by ID' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Budget item ID' })
  @ApiBody({ type: UpdateBudgetItemDto })
  @ApiResponse({ status: 200, description: 'Budget item updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Budget item not found' })
  async updateBudgetItem(
    @Param('id') id: string,
    @Body() updateBudgetItemDto: UpdateBudgetItemDto
  ) {
    return await this.eventsService.updateBudgetItem(id, updateBudgetItemDto);
  }

  @Delete('budget/:id')
  @ApiOperation({ summary: 'Delete budget item by ID' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Budget item ID' })
  @ApiResponse({ status: 200, description: 'Budget item deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Budget item not found' })
  async deleteBudgetItem(@Param('id') id: string) {
    return await this.eventsService.deleteBudgetItem(id);
  }

  @Get(':eventId/budget/summary')
  @ApiOperation({ summary: 'Get budget summary for event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Return budget summary' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getBudgetSummary(@Param('eventId') eventId: string) {
    return await this.eventsService.calculateBudgetSummary(eventId);
  }

  @Get(':eventId/budget/reminders')
  @ApiOperation({ summary: 'Get payment reminders for event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Return payment reminders' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getPaymentReminders(@Param('eventId') eventId: string) {
    return await this.eventsService.getPaymentReminders(eventId);
  }

  // Event checklist endpoints
  @Post(':eventId/checklist')
  @ApiOperation({ summary: 'Create checklist item for event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiBody({ type: CreateEventChecklistItemDto })
  @ApiResponse({ status: 201, description: 'Checklist item created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createEventChecklistItem(
    @Req() req: Request,
    @Param('eventId') eventId: string,
    @Body() createChecklistItemDto: CreateEventChecklistItemDto
  ) {
    // Verify that the current user owns the event
    const event = await this.eventsService['eventRepository'].findOne({ where: { id: eventId } });
    if (!event || event.userId !== req.user?.id) {
      throw new Error('Unauthorized to manage checklist for this event');
    }
    
    return await this.eventsService.createEventChecklistItem(eventId, createChecklistItemDto);
  }

  @Get(':eventId/checklist')
  @ApiOperation({ summary: 'Get checklist items for event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Return checklist items' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getEventChecklistItems(@Param('eventId') eventId: string) {
    return await this.eventsService.getEventChecklistItems(eventId);
  }

  @Get('checklist/:id')
  @ApiOperation({ summary: 'Get checklist item by ID' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Checklist item ID' })
  @ApiResponse({ status: 200, description: 'Return checklist item' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Checklist item not found' })
  async getEventChecklistItem(@Param('id') id: string) {
    return await this.eventsService.getEventChecklistItem(id);
  }

  @Patch('checklist/:id')
  @ApiOperation({ summary: 'Update checklist item by ID' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Checklist item ID' })
  @ApiBody({ type: UpdateEventChecklistItemDto })
  @ApiResponse({ status: 200, description: 'Checklist item updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Checklist item not found' })
  async updateEventChecklistItem(
    @Param('id') id: string,
    @Body() updateChecklistItemDto: UpdateEventChecklistItemDto
  ) {
    return await this.eventsService.updateEventChecklistItem(id, updateChecklistItemDto);
  }

  @Patch(':eventId/checklist/bulk-update')
  @ApiOperation({ summary: 'Bulk update checklist items for event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiBody({ type: BulkUpdateChecklistItemsDto })
  @ApiResponse({ status: 200, description: 'Checklist items updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async bulkUpdateChecklistItems(
    @Param('eventId') eventId: string,
    @Body() bulkUpdateDto: BulkUpdateChecklistItemsDto
  ) {
    return await this.eventsService.bulkUpdateChecklistItems(eventId, bulkUpdateDto.items);
  }

  @Delete('checklist/:id')
  @ApiOperation({ summary: 'Delete checklist item by ID' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Checklist item ID' })
  @ApiResponse({ status: 200, description: 'Checklist item deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Checklist item not found' })
  async deleteEventChecklistItem(@Param('id') id: string) {
    return await this.eventsService.deleteEventChecklistItem(id);
  }

  @Get(':eventId/timeline')
  @ApiOperation({ summary: 'Get event timeline' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Return event timeline' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getEventTimeline(@Param('eventId') eventId: string) {
    return await this.eventsService.getEventTimeline(eventId);
  }

  // Guest dietary restrictions and segmentation endpoints
  @Get(':eventId/guest-segmentation')
  @ApiOperation({ summary: 'Get guests by segmentation for event' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'eventId', description: 'Event ID' })
  @ApiResponse({ status: 200, description: 'Return guests by segmentation' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getGuestsBySegmentation(@Param('eventId') eventId: string) {
    return await this.eventsService.getGuestsBySegmentation(eventId);
  }

  @Patch('guest/:guestId/dietary-restrictions')
  @ApiOperation({ summary: 'Add dietary restriction for guest' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'guestId', description: 'Guest ID' })
  @ApiResponse({ status: 200, description: 'Dietary restriction added successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async addDietaryRestriction(
    @Param('guestId') guestId: string,
    @Body('restrictions') restrictions: any
  ) {
    return await this.eventsService.addDietaryRestriction(guestId, restrictions);
  }
}