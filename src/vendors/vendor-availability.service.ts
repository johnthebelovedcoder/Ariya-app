import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { VendorAvailability, AvailabilityStatus } from '../database/entities/vendor-availability.entity';
import { Vendor } from '../database/entities/vendor.entity';
import { 
  CreateVendorAvailabilityDto, 
  UpdateVendorAvailabilityDto, 
  CheckAvailabilityDto,
  BulkUpdateAvailabilityDto,
  GetAvailabilityDto
} from './dto/vendor-availability.dto';

@Injectable()
export class VendorAvailabilityService {
  constructor(
    @InjectRepository(VendorAvailability)
    private availabilityRepository: Repository<VendorAvailability>,
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
  ) {}

  /**
   * Create vendor availability
   */
  async createAvailability(vendorId: string, createDto: CreateVendorAvailabilityDto): Promise<VendorAvailability> {
    // Check if vendor exists
    const vendor = await this.vendorRepository.findOne({ where: { id: vendorId } });
    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    // Check if availability for this date already exists for this vendor
    const existing = await this.availabilityRepository.findOne({
      where: { 
        vendorId, 
        date: createDto.date 
      }
    });

    if (existing) {
      throw new Error('Availability already exists for this date');
    }

    const availability = new VendorAvailability();
    Object.assign(availability, createDto);
    availability.vendor = vendor;
    availability.vendorId = vendorId;

    return await this.availabilityRepository.save(availability);
  }

  /**
   * Get availability for a vendor
   */
  async getAvailability(vendorId: string, filters?: GetAvailabilityDto): Promise<VendorAvailability[]> {
    const whereConditions: any = { vendorId };

    if (filters?.startDate && filters?.endDate) {
      whereConditions.date = Between(filters.startDate, filters.endDate);
    } else if (filters?.startDate) {
      whereConditions.date = Between(filters.startDate, new Date(filters.startDate.getTime() + 30 * 24 * 60 * 60 * 1000)); // Next 30 days
    }

    return await this.availabilityRepository.find({
      where: whereConditions,
      order: { date: 'ASC' }
    });
  }

  /**
   * Get availability by ID
   */
  async getAvailabilityById(id: string): Promise<VendorAvailability> {
    const availability = await this.availabilityRepository.findOne({
      where: { id },
      relations: ['vendor']
    });

    if (!availability) {
      throw new NotFoundException('Availability not found');
    }

    return availability;
  }

  /**
   * Update availability
   */
  async updateAvailability(id: string, vendorId: string, updateDto: UpdateVendorAvailabilityDto): Promise<VendorAvailability> {
    const availability = await this.availabilityRepository.findOne({
      where: { id, vendorId }
    });

    if (!availability) {
      throw new NotFoundException('Availability not found or you do not have permission to update it');
    }

    Object.assign(availability, updateDto);

    return await this.availabilityRepository.save(availability);
  }

  /**
   * Delete availability
   */
  async deleteAvailability(id: string, vendorId: string): Promise<void> {
    const result = await this.availabilityRepository.delete({ id, vendorId });
    
    if (result.affected === 0) {
      throw new NotFoundException('Availability not found or you do not have permission to delete it');
    }
  }

  /**
   * Check if vendor is available at a specific time
   */
  async checkAvailability(vendorId: string, checkDto: CheckAvailabilityDto): Promise<boolean> {
    // Find availability record for the specific date
    const availability = await this.availabilityRepository.findOne({
      where: { 
        vendorId, 
        date: checkDto.date 
      }
    });

    if (!availability) {
      return false; // No availability record for this date
    }

    // Check if the requested time slot is available
    const requestedStart = this.timeStringToMinutes(checkDto.startTime);
    const requestedEnd = this.timeStringToMinutes(checkDto.endTime);

    for (const slot of availability.timeSlots) {
      const slotStart = this.timeStringToMinutes(slot.startTime);
      const slotEnd = this.timeStringToMinutes(slot.endTime);

      // Check if the requested time overlaps with any unavailable/blocked slot
      if (requestedStart < slotEnd && requestedEnd > slotStart) {
        // Check if the slot is not available
        if (slot.status !== AvailabilityStatus.AVAILABLE) {
          return false; // Slot is not available
        }
      }
    }

    // If we reach here, the time slot is available
    return true;
  }

  /**
   * Get available time slots for a specific date
   */
  async getAvailableTimeSlots(vendorId: string, date: Date): Promise<any[]> {
    const availability = await this.availabilityRepository.findOne({
      where: { vendorId, date }
    });

    if (!availability) {
      return []; // No availability record for this date
    }

    // Return only the available slots
    return availability.timeSlots.filter(slot => slot.status === AvailabilityStatus.AVAILABLE);
  }

  /**
   * Bulk update availability
   */
  async bulkUpdateAvailability(vendorId: string, bulkDto: BulkUpdateAvailabilityDto): Promise<VendorAvailability[]> {
    const results: VendorAvailability[] = [];

    for (const updateDto of bulkDto.availabilities) {
      // Need to find by vendorId and date to get the ID
      const existing = await this.availabilityRepository.findOne({
        where: { vendorId, date: updateDto.date }
      });

      if (existing) {
        const updated = await this.updateAvailability(existing.id, vendorId, updateDto);
        results.push(updated);
      }
    }

    return results;
  }

  /**
   * Helper function to convert time string to minutes
   */
  private timeStringToMinutes(timeStr: string): number {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  }

  /**
   * Helper function to check if two time ranges overlap
   */
  private checkTimeOverlap(start1: number, end1: number, start2: number, end2: number): boolean {
    return start1 < end2 && start2 < end1;
  }
}