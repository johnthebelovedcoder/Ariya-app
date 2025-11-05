import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vendor } from '../database/entities/vendor.entity';
import { User } from '../database/entities/user.entity';
import { UserRole } from '../database/entities/user.entity';

@Injectable()
export class VendorUserService {
  constructor(
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async createVendorProfile(userId: string, vendorData: Partial<Vendor>): Promise<Vendor> {
    // First, update the user role to VENDOR
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (user) {
      user.role = UserRole.VENDOR;
      await this.userRepository.save(user);
    }

    // Create the vendor profile
    const vendor = new Vendor();
    Object.assign(vendor, vendorData);
    
    // Set the user relationship
    vendor.userId = userId;

    return await this.vendorRepository.save(vendor);
  }

  async getVendorByUserId(userId: string): Promise<Vendor> {
    return await this.vendorRepository.findOne({
      where: { userId },
    });
  }

  async linkUserToVendor(userId: string, vendorId: string): Promise<User> {
    // Update user role to vendor
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (user) {
      user.role = UserRole.VENDOR;
      await this.userRepository.save(user);
    }

    // Update vendor to be linked to user
    await this.vendorRepository.update(vendorId, { 
      userId: userId 
    });

    return await this.userRepository.findOne({ where: { id: userId } });
  }

  async getUserWithVendorProfile(userId: string): Promise<{ user: User; vendor?: Vendor }> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    
    let vendor: Vendor | undefined;
    if (user.hasVendorProfile) {
      vendor = await this.vendorRepository.findOne({
        where: { userId: userId },
      });
    }

    return { user, vendor };
  }
}