import { Controller, Get, Post, Body, Put, Delete, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Request } from 'express';
import { User as UserType } from '../database/entities/user.entity';
import { UserRole } from '../database/entities/user.entity';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';

@ApiTags('Reviews')
@Controller('api/v1/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Submit a new review' })
  @ApiResponse({ status: 201, description: 'Review created successfully.' })
  async create(@Body() createReviewDto: CreateReviewDto, @Req() req: Request) {
    const user = req.user as UserType;
    return await this.reviewsService.create(createReviewDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all reviews with optional filters' })
  @ApiResponse({ status: 200, description: 'Return reviews.' })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('vendorId') vendorId?: string,
    @Query('userId') userId?: string,
    @Query('minRating') minRating?: number,
    @Query('maxRating') maxRating?: number,
    @Query('isVerified') isVerified?: string
  ) {
    return await this.reviewsService.findWithFilters(
      +page,
      +limit,
      vendorId,
      userId,
      minRating ? +minRating : undefined,
      maxRating ? +maxRating : undefined,
      isVerified ? isVerified === 'true' : undefined
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific review' })
  @ApiParam({ name: 'id', description: 'Review ID' })
  @ApiResponse({ status: 200, description: 'Return review details.' })
  async findOne(@Param('id') id: string) {
    return await this.reviewsService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a specific review' })
  @ApiParam({ name: 'id', description: 'Review ID' })
  @ApiResponse({ status: 200, description: 'Review updated successfully.' })
  async update(
    @Param('id') id: string,
    @Body() updateReviewDto: UpdateReviewDto,
    @Req() req: Request
  ) {
    const user = req.user as UserType;
    return await this.reviewsService.update(id, updateReviewDto, user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a specific review' })
  @ApiParam({ name: 'id', description: 'Review ID' })
  @ApiResponse({ status: 200, description: 'Review deleted successfully.' })
  async remove(@Param('id') id: string, @Req() req: Request) {
    const user = req.user as UserType;
    await this.reviewsService.remove(id, user);
    return { message: 'Review deleted successfully' };
  }

  @Get('vendor/:vendorId')
  @ApiOperation({ summary: 'Get reviews for a specific vendor' })
  @ApiParam({ name: 'vendorId', description: 'Vendor ID' })
  @ApiResponse({ status: 200, description: 'Return vendor reviews.' })
  async findByVendor(@Param('vendorId') vendorId: string) {
    return await this.reviewsService.findByVendor(vendorId);
  }

  @Post(':id/helpful')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Mark a review as helpful' })
  @ApiParam({ name: 'id', description: 'Review ID' })
  @ApiResponse({ status: 200, description: 'Review marked as helpful.' })
  async markAsHelpful(@Param('id') reviewId: string, @Req() req: Request) {
    const user = req.user as UserType;
    return await this.reviewsService.markAsHelpful(reviewId, user);
  }

  @Post(':id/response')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Vendor response to a review" })
  @ApiParam({ name: 'id', description: 'Review ID' })
  @ApiResponse({ status: 200, description: 'Vendor response added successfully.' })
  async vendorResponse(
    @Param('id') reviewId: string,
    @Body('response') response: string,
    @Req() req: Request
  ) {
    const user = req.user as UserType;
    return await this.reviewsService.vendorResponse(reviewId, response, user);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get reviews by a specific user' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'Return reviews by user.' })
  async findByUser(@Param('userId') userId: string) {
    return await this.reviewsService.findByUser(userId);
  }

  @Get('my-reviews')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get reviews written by current user' })
  @ApiResponse({ status: 200, description: 'Return reviews by current user.' })
  async getMyReviews(@Req() req: Request) {
    const user = req.user as UserType;
    return await this.reviewsService.findByUser(user.id);
  }
}