import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Query, Req } from '@nestjs/common';
import { VendorAvailabilityService } from './vendor-availability.service';
import { 
  CreateVendorAvailabilityDto, 
  UpdateVendorAvailabilityDto, 
  CheckAvailabilityDto, 
  BulkUpdateAvailabilityDto,
  GetAvailabilityDto
} from './dto/vendor-availability.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Request } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth, ApiParam } from '@nestjs/swagger';

@ApiTags('Vendor Availability')
@Controller('api/v1/vendors/availability')
export class VendorAvailabilityController {
  constructor(private readonly availabilityService: VendorAvailabilityService) {}

  @Post()
  @ApiOperation({ summary: 'Create vendor availability' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({ type: CreateVendorAvailabilityDto })
  @ApiResponse({ status: 201, description: 'Availability created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Vendor not found' })
  async createAvailability(@Req() req: Request, @Body() createDto: CreateVendorAvailabilityDto) {
    const vendorId = req.user?.vendorId; // Assumes vendorId is in JWT
    if (!vendorId) {
      throw new Error('Vendor ID is required');
    }
    return await this.availabilityService.createAvailability(vendorId, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get availability for vendors' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiResponse({ status: 200, description: 'Availability retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAvailability(@Req() req: Request, @Query() filters: GetAvailabilityDto) {
    // If the user is a vendor, only return their own availability
    // If the user is an admin or planner, they can see other vendors' availability
    const vendorId = req.user?.vendorId || filters.vendorId;
    if (!vendorId) {
      throw new Error('Vendor ID is required');
    }
    return await this.availabilityService.getAvailability(vendorId, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get specific availability record' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Availability ID' })
  @ApiResponse({ status: 200, description: 'Availability retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Availability not found' })
  async getAvailabilityById(@Param('id') id: string) {
    return await this.availabilityService.getAvailabilityById(id);
  }

  @Get('vendor/:vendorId')
  @ApiOperation({ summary: 'Get availability for a specific vendor' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiResponse({ status: 200, description: 'Availability retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAvailabilityByVendor(@Param('vendorId') vendorId: string, @Query() filters: GetAvailabilityDto) {
    return await this.availabilityService.getAvailability(vendorId, filters);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update vendor availability' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Availability ID' })
  @ApiBody({ type: UpdateVendorAvailabilityDto })
  @ApiResponse({ status: 200, description: 'Availability updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Availability not found' })
  async updateAvailability(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() updateDto: UpdateVendorAvailabilityDto
  ) {
    const vendorId = req.user?.vendorId; // Assumes vendorId is in JWT
    if (!vendorId) {
      throw new Error('Vendor ID is required');
    }
    return await this.availabilityService.updateAvailability(id, vendorId, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete vendor availability' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id', description: 'Availability ID' })
  @ApiResponse({ status: 200, description: 'Availability deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Availability not found' })
  async deleteAvailability(@Req() req: Request, @Param('id') id: string) {
    const vendorId = req.user?.vendorId; // Assumes vendorId is in JWT
    if (!vendorId) {
      throw new Error('Vendor ID is required');
    }
    await this.availabilityService.deleteAvailability(id, vendorId);
    return { message: 'Availability deleted successfully' };
  }

  @Post('check')
  @ApiOperation({ summary: 'Check if vendor is available at a specific time' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({ type: CheckAvailabilityDto })
  @ApiResponse({ status: 200, description: 'Availability check result' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async checkAvailability(@Body() checkDto: CheckAvailabilityDto) {
    // This requires vendorId in the DTO or context
    // For demo purposes, we'll assume a vendorId is provided in the request body
    if (!checkDto['vendorId']) {
      throw new Error('Vendor ID is required in the request');
    }
    const isAvailable = await this.availabilityService.checkAvailability(checkDto['vendorId'], checkDto);
    return { available: isAvailable };
  }

  @Post('check/:vendorId')
  @ApiOperation({ summary: 'Check if a specific vendor is available at a specific time' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        date: { type: 'string', format: 'date' },
        startTime: { type: 'string', example: '09:00' },
        endTime: { type: 'string', example: '10:00' }
      }
    }
  })
  @ApiResponse({ status: 200, description: 'Availability check result' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async checkVendorAvailability(
    @Param('vendorId') vendorId: string,
    @Body() checkDto: CheckAvailabilityDto
  ) {
    const isAvailable = await this.availabilityService.checkAvailability(vendorId, checkDto);
    return { available: isAvailable };
  }

  @Post('bulk-update')
  @ApiOperation({ summary: 'Bulk update vendor availability' })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiBody({ type: BulkUpdateAvailabilityDto })
  @ApiResponse({ status: 200, description: 'Availability updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async bulkUpdateAvailability(
    @Req() req: Request,
    @Body() bulkDto: BulkUpdateAvailabilityDto
  ) {
    const vendorId = req.user?.vendorId; // Assumes vendorId is in JWT
    if (!vendorId) {
      throw new Error('Vendor ID is required');
    }
    return await this.availabilityService.bulkUpdateAvailability(vendorId, bulkDto);
  }
}