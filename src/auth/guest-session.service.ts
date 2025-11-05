import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { User, UserRole } from '../database/entities/user.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class GuestSessionService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async createGuestUser(sessionId?: string): Promise<User> {
    const guest = new User();
    guest.email = `guest-${uuidv4()}@example.com`; // Temporary email for guest
    guest.name = 'Guest User';
    guest.role = UserRole.GUEST;
    guest.isGuest = true;
    guest.guestSessionId = sessionId || uuidv4();
    guest.isActive = true;
    guest.isVerified = false;

    // Set a temporary password to satisfy the not-null constraint
    guest.password = uuidv4(); // This should be a hashed placeholder

    return await this.userRepository.save(guest);
  }

  async getOrCreateGuestUser(sessionId: string): Promise<User> {
    // First try to find an existing guest user with this session ID
    let guestUser = await this.userRepository.findOne({
      where: { 
        guestSessionId: sessionId, 
        isGuest: true,
        isActive: true
      },
    });

    if (!guestUser) {
      // Create a new guest user if none exists with this session ID
      guestUser = await this.createGuestUser(sessionId);
    }

    return guestUser;
  }

  async convertGuestToRegistered(guestUserId: string, email: string, name: string, password: string): Promise<User> {
    const guestUser = await this.userRepository.findOne({
      where: { id: guestUserId, isGuest: true },
    });

    if (!guestUser) {
      throw new Error('Guest user not found');
    }

    // Update the guest user to become a registered planner
    guestUser.email = email;
    guestUser.name = name;
    guestUser.password = password;
    guestUser.role = UserRole.PLANNER;
    guestUser.isGuest = false;
    guestUser.isVerified = false; // Will need verification after conversion

    return await this.userRepository.save(guestUser);
  }

  async cleanupExpiredGuests(): Promise<void> {
    // For example, delete guest users who haven't been active for 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    await this.userRepository.update(
      {
        isGuest: true,
        isActive: false,
        createdAt: LessThan(thirtyDaysAgo),
      },
      { isActive: false },
    );
  }
}