import { Injectable } from '@nestjs/common';
import DataLoader from 'dataloader';
import { User } from '../database/entities/user.entity';
import { Event } from '../database/entities/event.entity';
import { Vendor } from '../database/entities/vendor.entity';
import { Booking } from '../database/entities/booking.entity';
import { Message } from '../database/entities/message.entity';
import { Payment } from '../database/entities/payment.entity';
import { Review } from '../database/entities/review.entity';
import { RegistryContribution } from '../database/entities/registry-contribution.entity';
import { PortfolioItem } from '../database/entities/portfolio-item.entity';
import { EventTemplate } from '../database/entities/event-template.entity';

@Injectable()
export class DataLoaderService {
  // DataLoaders for different entities
  private userLoader: DataLoader<string, User>;
  private eventLoader: DataLoader<string, Event>;
  private vendorLoader: DataLoader<string, Vendor>;
  private bookingLoader: DataLoader<string, Booking>;
  private messageLoader: DataLoader<string, Message>;
  private paymentLoader: DataLoader<string, Payment>;
  private reviewLoader: DataLoader<string, Review>;
  private contributionLoader: DataLoader<string, RegistryContribution>;
  private portfolioItemLoader: DataLoader<string, PortfolioItem>;
  private templateLoader: DataLoader<string, EventTemplate>;

  constructor() {
    // Initialize DataLoaders with batch loading functions
    this.userLoader = new DataLoader<string, User>(this.batchLoadUsers.bind(this));
    this.eventLoader = new DataLoader<string, Event>(this.batchLoadEvents.bind(this));
    this.vendorLoader = new DataLoader<string, Vendor>(this.batchLoadVendors.bind(this));
    this.bookingLoader = new DataLoader<string, Booking>(this.batchLoadBookings.bind(this));
    this.messageLoader = new DataLoader<string, Message>(this.batchLoadMessages.bind(this));
    this.paymentLoader = new DataLoader<string, Payment>(this.batchLoadPayments.bind(this));
    this.reviewLoader = new DataLoader<string, Review>(this.batchLoadReviews.bind(this));
    this.contributionLoader = new DataLoader<string, RegistryContribution>(this.batchLoadContributions.bind(this));
    this.portfolioItemLoader = new DataLoader<string, PortfolioItem>(this.batchLoadPortfolioItems.bind(this));
    this.templateLoader = new DataLoader<string, EventTemplate>(this.batchLoadTemplates.bind(this));
  }

  // Batch loading functions
  private async batchLoadUsers(userIds: string[]): Promise<User[]> {
    // In a real implementation, this would fetch users from the database
    // For now, we'll return mock data
    console.log(`Batch loading ${userIds.length} users:`, userIds);
    
    return userIds.map(id => ({
      id,
      email: `user${id}@example.com`,
      name: `User ${id}`,
      role: 'PLANNER',
      isActive: true,
      isVerified: true,
      isSuspended: false,
      failedLoginAttempts: 0,
      tokenVersion: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    } as User));
  }

  private async batchLoadEvents(eventIds: string[]): Promise<Event[]> {
    // In a real implementation, this would fetch events from the database
    // For now, we'll return mock data
    console.log(`Batch loading ${eventIds.length} events:`, eventIds);
    
    return eventIds.map(id => ({
      id,
      name: `Event ${id}`,
      type: 'WEDDING',
      date: new Date(),
      location: 'New York, NY',
      budget: 50000,
      isCompleted: false,
      userId: `user-${id}`,
      createdAt: new Date(),
      updatedAt: new Date()
    } as Event));
  }

  private async batchLoadVendors(vendorIds: string[]): Promise<Vendor[]> {
    // In a real implementation, this would fetch vendors from the database
    // For now, we'll return mock data
    console.log(`Batch loading ${vendorIds.length} vendors:`, vendorIds);
    
    return vendorIds.map(id => ({
      id,
      name: `Vendor ${id}`,
      category: 'CATERING',
      rating: 4.5,
      isActive: true,
      isFeatured: false,
      bookingCount: 10,
      userId: `user-${id}`,
      createdAt: new Date(),
      updatedAt: new Date()
    } as Vendor));
  }

  private async batchLoadBookings(bookingIds: string[]): Promise<Booking[]> {
    // In a real implementation, this would fetch bookings from the database
    // For now, we'll return mock data
    console.log(`Batch loading ${bookingIds.length} bookings:`, bookingIds);
    
    return bookingIds.map(id => ({
      id,
      status: 'CONFIRMED',
      amount: 5000,
      bookingDate: new Date(),
      userId: `user-${id}`,
      vendorId: `vendor-${id}`,
      eventId: `event-${id}`,
      createdAt: new Date(),
      updatedAt: new Date()
    } as Booking));
  }

  private async batchLoadMessages(messageIds: string[]): Promise<Message[]> {
    // In a real implementation, this would fetch messages from the database
    // For now, we'll return mock data
    console.log(`Batch loading ${messageIds.length} messages:`, messageIds);
    
    return messageIds.map(id => ({
      id,
      content: `Message ${id}`,
      status: 'SENT',
      isRead: false,
      senderId: `user-${id}-sender`,
      receiverId: `user-${id}-receiver`,
      createdAt: new Date(),
      updatedAt: new Date()
    } as Message));
  }

  private async batchLoadPayments(paymentIds: string[]): Promise<Payment[]> {
    // In a real implementation, this would fetch payments from the database
    // For now, we'll return mock data
    console.log(`Batch loading ${paymentIds.length} payments:`, paymentIds);
    
    return paymentIds.map(id => ({
      id,
      amount: 5000,
      status: 'COMPLETED',
      method: 'CARD',
      userId: `user-${id}`,
      vendorId: `vendor-${id}`,
      bookingId: `booking-${id}`,
      customerFee: 150,
      vendorCommission: 350,
      platformRevenue: 500,
      createdAt: new Date(),
      updatedAt: new Date()
    } as unknown as Payment));
  }

  private async batchLoadReviews(reviewIds: string[]): Promise<Review[]> {
    // In a real implementation, this would fetch reviews from the database
    // For now, we'll return mock data
    console.log(`Batch loading ${reviewIds.length} reviews:`, reviewIds);
    
    return reviewIds.map(id => ({
      id,
      rating: 5,
      comment: `Great service ${id}`,
      userId: `user-${id}`,
      vendorId: `vendor-${id}`,
      bookingId: `booking-${id}`,
      createdAt: new Date(),
      updatedAt: new Date()
    } as unknown as Review));
  }

  private async batchLoadContributions(contributionIds: string[]): Promise<RegistryContribution[]> {
    // In a real implementation, this would fetch contributions from the database
    // For now, we'll return mock data
    console.log(`Batch loading ${contributionIds.length} contributions:`, contributionIds);
    
    return contributionIds.map(id => ({
      id,
      amount: 1000,
      message: `Thank you ${id}`,
      contributorName: `Contributor ${id}`,
      contributorEmail: `contributor${id}@example.com`,
      eventId: `event-${id}`,
      createdAt: new Date(),
      updatedAt: new Date()
    } as unknown as RegistryContribution));
  }

  private async batchLoadPortfolioItems(portfolioItemIds: string[]): Promise<PortfolioItem[]> {
    // In a real implementation, this would fetch portfolio items from the database
    // For now, we'll return mock data
    console.log(`Batch loading ${portfolioItemIds.length} portfolio items:`, portfolioItemIds);
    
    return portfolioItemIds.map(id => ({
      id,
      title: `Portfolio Item ${id}`,
      description: `Description for item ${id}`,
      images: [`image${id}.jpg`],
      vendorId: `vendor-${id}`,
      createdAt: new Date(),
      updatedAt: new Date()
    } as PortfolioItem));
  }

  private async batchLoadTemplates(templateIds: string[]): Promise<EventTemplate[]> {
    // In a real implementation, this would fetch templates from the database
    // For now, we'll return mock data
    console.log(`Batch loading ${templateIds.length} templates:`, templateIds);
    
    return templateIds.map(id => ({
      id,
      name: `Template ${id}`,
      description: `Template description ${id}`,
      configuration: { theme: 'modern', colors: ['#ff0000', '#00ff00', '#0000ff'] },
      userId: `user-${id}`,
      isPublic: true,
      isPremium: false,
      usageCount: 5,
      createdAt: new Date(),
      updatedAt: new Date()
    } as unknown as EventTemplate));
  }

  // Public methods to load data
  async loadUser(userId: string): Promise<User> {
    return await this.userLoader.load(userId);
  }

  async loadEvent(eventId: string): Promise<Event> {
    return await this.eventLoader.load(eventId);
  }

  async loadVendor(vendorId: string): Promise<Vendor> {
    return await this.vendorLoader.load(vendorId);
  }

  async loadBooking(bookingId: string): Promise<Booking> {
    return await this.bookingLoader.load(bookingId);
  }

  async loadMessage(messageId: string): Promise<Message> {
    return await this.messageLoader.load(messageId);
  }

  async loadPayment(paymentId: string): Promise<Payment> {
    return await this.paymentLoader.load(paymentId);
  }

  async loadReview(reviewId: string): Promise<Review> {
    return await this.reviewLoader.load(reviewId);
  }

  async loadContribution(contributionId: string): Promise<RegistryContribution> {
    return await this.contributionLoader.load(contributionId);
  }

  async loadPortfolioItem(portfolioItemId: string): Promise<PortfolioItem> {
    return await this.portfolioItemLoader.load(portfolioItemId);
  }

  async loadTemplate(templateId: string): Promise<EventTemplate> {
    return await this.templateLoader.load(templateId);
  }

  // Methods to load multiple entities at once
  async loadUsers(userIds: string[]): Promise<User[]> {
    return await this.userLoader.loadMany(userIds) as User[];
  }

  async loadEvents(eventIds: string[]): Promise<Event[]> {
    return await this.eventLoader.loadMany(eventIds) as Event[];
  }

  async loadVendors(vendorIds: string[]): Promise<Vendor[]> {
    return await this.vendorLoader.loadMany(vendorIds) as Vendor[];
  }

  async loadBookings(bookingIds: string[]): Promise<Booking[]> {
    return await this.bookingLoader.loadMany(bookingIds) as Booking[];
  }

  async loadMessages(messageIds: string[]): Promise<Message[]> {
    return await this.messageLoader.loadMany(messageIds) as Message[];
  }

  async loadPayments(paymentIds: string[]): Promise<Payment[]> {
    return await this.paymentLoader.loadMany(paymentIds) as Payment[];
  }

  async loadReviews(reviewIds: string[]): Promise<Review[]> {
    return await this.reviewLoader.loadMany(reviewIds) as Review[];
  }

  async loadContributions(contributionIds: string[]): Promise<RegistryContribution[]> {
    return await this.contributionLoader.loadMany(contributionIds) as RegistryContribution[];
  }

  async loadPortfolioItems(portfolioItemIds: string[]): Promise<PortfolioItem[]> {
    return await this.portfolioItemLoader.loadMany(portfolioItemIds) as PortfolioItem[];
  }

  async loadTemplates(templateIds: string[]): Promise<EventTemplate[]> {
    return await this.templateLoader.loadMany(templateIds) as EventTemplate[];
  }

  // Clear cache for specific entities
  clearUserCache(userId: string): void {
    this.userLoader.clear(userId);
  }

  clearEventCache(eventId: string): void {
    this.eventLoader.clear(eventId);
  }

  clearVendorCache(vendorId: string): void {
    this.vendorLoader.clear(vendorId);
  }

  // Clear all caches
  clearAllCaches(): void {
    this.userLoader.clearAll();
    this.eventLoader.clearAll();
    this.vendorLoader.clearAll();
    this.bookingLoader.clearAll();
    this.messageLoader.clearAll();
    this.paymentLoader.clearAll();
    this.reviewLoader.clearAll();
    this.contributionLoader.clearAll();
    this.portfolioItemLoader.clearAll();
    this.templateLoader.clearAll();
  }

  // Prime cache with known data
  primeUserCache(userId: string, user: User): void {
    this.userLoader.prime(userId, user);
  }

  primeEventCache(eventId: string, event: Event): void {
    this.eventLoader.prime(eventId, event);
  }

  primeVendorCache(vendorId: string, vendor: Vendor): void {
    this.vendorLoader.prime(vendorId, vendor);
  }
}