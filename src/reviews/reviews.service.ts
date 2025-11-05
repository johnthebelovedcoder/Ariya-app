import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere, MoreThanOrEqual, LessThanOrEqual, Between } from 'typeorm';
import { Review } from '../database/entities/review.entity';
import { Vendor } from '../database/entities/vendor.entity';
import { User } from '../database/entities/user.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { UserRole } from '../database/entities/user.entity';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(createReviewDto: CreateReviewDto, user: User): Promise<Review> {
    // Check if vendor exists
    const vendor = await this.vendorRepository.findOne({ where: { id: createReviewDto.vendorId } });
    if (!vendor) {
      throw new Error('Vendor not found');
    }

    // Create the review
    const review = new Review();
    review.rating = createReviewDto.rating;
    review.comment = createReviewDto.content;
    review.vendor = vendor;
    review.userId = user.id;
    review.vendorId = createReviewDto.vendorId;
    review.isVerified = createReviewDto.isVerified || false;
    review.helpfulByUsers = [];

    // In a real application, you'd verify if the user actually booked with this vendor
    // For now, we'll mark it as unverified by default
    review.isVerified = false;

    return await this.reviewRepository.save(review);
  }

  async findAll(): Promise<Review[]> {
    return await this.reviewRepository.find({ 
      relations: ['vendor', 'user'] 
    });
  }

  async findWithFilters(
    page: number = 1, 
    limit: number = 10,
    vendorId?: string,
    userId?: string,
    minRating?: number,
    maxRating?: number,
    isVerified?: boolean
  ): Promise<{ data: Review[]; total: number; page: number; limit: number }> {
    const where: FindOptionsWhere<Review> = {};

    if (vendorId) {
      where.vendorId = vendorId;
    }
    if (userId) {
      where.userId = userId;
    }
    if (minRating !== undefined && maxRating !== undefined) {
      where.rating = Between(minRating, maxRating);
    } else if (minRating !== undefined) {
      where.rating = MoreThanOrEqual(minRating);
    } else if (maxRating !== undefined) {
      where.rating = LessThanOrEqual(maxRating);
    }
    if (isVerified !== undefined) {
      where.isVerified = isVerified;
    }

    const [data, total] = await this.reviewRepository.findAndCount({
      where,
      relations: ['vendor', 'user'],
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' }
    });

    return {
      data,
      total,
      page,
      limit
    };
  }

  async findOne(id: string): Promise<Review> {
    return await this.reviewRepository.findOne({ 
      where: { id },
      relations: ['vendor', 'user']
    });
  }

  async update(id: string, updateReviewDto: UpdateReviewDto, user: User): Promise<Review> {
    // Find the review
    const review = await this.reviewRepository.findOne({ 
      where: { id },
      relations: ['user']
    });

    if (!review) {
      throw new Error('Review not found');
    }

    // Check if user has permission to update the review
    if (user.role !== UserRole.ADMIN && review.userId !== user.id) {
      throw new ForbiddenException('You can only update your own reviews');
    }

    // Update the review
    Object.assign(review, updateReviewDto);
    
    return await this.reviewRepository.save(review);
  }

  async remove(id: string, user: User): Promise<void> {
    // Find the review
    const review = await this.reviewRepository.findOne({ 
      where: { id },
      relations: ['user']
    });

    if (!review) {
      throw new Error('Review not found');
    }

    // Check if user has permission to delete the review
    if (user.role !== UserRole.ADMIN && review.userId !== user.id) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    await this.reviewRepository.delete(id);
  }

  async findByVendor(vendorId: string): Promise<Review[]> {
    return await this.reviewRepository.find({
      where: { vendorId },
      relations: ['user'],
      order: { createdAt: 'DESC' }
    });
  }

  async findByUser(userId: string): Promise<Review[]> {
    return await this.reviewRepository.find({
      where: { userId },
      relations: ['vendor'],
      order: { createdAt: 'DESC' }
    });
  }

  async findByEvent(eventId: string): Promise<Review[]> {
    // This would require the review to have an event relation
    // For now, returning an empty array
    return [];
  }

  async markAsHelpful(reviewId: string, user: User): Promise<Review> {
    const review = await this.reviewRepository.findOne({ where: { id: reviewId } });

    if (!review) {
      throw new Error('Review not found');
    }

    // Check if user already marked this as helpful
    if (!review.helpfulByUsers) {
      review.helpfulByUsers = [];
    }

    if (!review.helpfulByUsers.includes(user.id)) {
      review.helpfulByUsers.push(user.id);
      review.helpfulCount = (review.helpfulCount || 0) + 1;
    }

    return await this.reviewRepository.save(review);
  }

  async vendorResponse(reviewId: string, response: string, vendor: User): Promise<Review> {
    const review = await this.reviewRepository.findOne({ 
      where: { id: reviewId },
      relations: ['vendor']
    });

    if (!review) {
      throw new Error('Review not found');
    }

    // Check if the user is the vendor who was reviewed
    if (vendor.role !== UserRole.ADMIN && review.vendorId !== vendor.id) {
      throw new ForbiddenException('You can only respond to reviews for your own services');
    }

    review.response = response;
    review.respondedAt = new Date();

    return await this.reviewRepository.save(review);
  }

  async getAverageRatingForVendor(vendorId: string): Promise<number> {
    const reviews = await this.reviewRepository.find({ where: { vendorId } });
    
    if (reviews.length === 0) {
      return 0;
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    return totalRating / reviews.length;
  }
}