import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { Event } from '../../database/entities/event.entity';
import { Vendor } from '../../database/entities/vendor.entity';
import { Booking } from '../../database/entities/booking.entity';
import { Guest } from '../../database/entities/guest.entity';

@Injectable()
export class OwnershipGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(Guest)
    private guestRepository: Repository<Guest>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requireOwnership = this.reflector.getAllAndOverride<boolean>('ownership', [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (!requireOwnership) {
      return true;
    }
    
    const request = context.switchToHttp().getRequest();
    const { user, params, body } = request;
    const resourceType = this.reflector.getAllAndOverride<string>('resourceType', [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }
    
    // Get the resource ID from the route parameters or body
    const resourceId = params.id || params.eventId || params.vendorId || params.bookingId || params.guestId || body.id;
    
    if (!resourceId) {
      throw new ForbiddenException('Resource ID not provided');
    }
    
    // Check ownership based on resource type
    switch (resourceType) {
      case 'event':
        return this.checkEventOwnership(user.id, resourceId);
      case 'vendor':
        return this.checkVendorOwnership(user.id, resourceId);
      case 'booking':
        return this.checkBookingOwnership(user.id, resourceId);
      case 'guest':
        return this.checkGuestOwnership(user.id, resourceId);
      default:
        // For resources that don't have specific ownership rules or require admin access
        return user.role === 'ADMIN';
    }
  }

  private async checkEventOwnership(userId: string, eventId: string): Promise<boolean> {
    const event = await this.eventRepository.findOne({
      where: { id: eventId },
      relations: ['user']
    });
    
    if (!event) {
      throw new ForbiddenException('Event not found');
    }
    
    // Event planner can manage their own events
    if (event.userId === userId) {
      return true;
    }
    
    // Admin can manage any event
    if (event.user?.role === 'ADMIN') {
      return true;
    }
    
    throw new ForbiddenException('You do not have permission to access this event');
  }

  private async checkVendorOwnership(userId: string, vendorId: string): Promise<boolean> {
    const vendor = await this.vendorRepository.findOne({
      where: { id: vendorId },
      relations: ['user']
    });
    
    if (!vendor) {
      throw new ForbiddenException('Vendor not found');
    }
    
    // User can manage their own vendor profile
    if (vendor.userId === userId) {
      return true;
    }
    
    // Admin can manage any vendor
    if (vendor.user?.role === 'ADMIN') {
      return true;
    }
    
    throw new ForbiddenException('You do not have permission to access this vendor');
  }

  private async checkBookingOwnership(userId: string, bookingId: string): Promise<boolean> {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      relations: ['user', 'event', 'vendor']
    });
    
    if (!booking) {
      throw new ForbiddenException('Booking not found');
    }
    
    // Event planner can manage bookings for their events or the user who made the booking
    if (booking.userId === userId || booking.event?.userId === userId) {
      return true;
    }
    
    // Vendor can manage bookings for their services
    if (booking.vendorId === userId || booking.vendor?.userId === userId) {
      return true;
    }
    
    // Admin can manage any booking
    if (booking.user?.role === 'ADMIN') {
      return true;
    }
    
    throw new ForbiddenException('You do not have permission to access this booking');
  }

  private async checkGuestOwnership(userId: string, guestId: string): Promise<boolean> {
    const guest = await this.guestRepository.findOne({
      where: { id: guestId },
      relations: ['event']
    });
    
    if (!guest) {
      throw new ForbiddenException('Guest not found');
    }
    
    // Event planner can manage guests for their events
    if (guest.event?.userId === userId) {
      return true;
    }
    
    // Admin can manage any guest
    if (guest.event?.user?.role === 'ADMIN') {
      return true;
    }
    
    throw new ForbiddenException('You do not have permission to access this guest');
  }
}