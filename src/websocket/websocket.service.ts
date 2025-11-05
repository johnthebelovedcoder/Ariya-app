import { Injectable } from '@nestjs/common';
import { Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class WebsocketService {
  private connectedClients: Map<string, { socketId: string; userId: string }> = new Map();
  private userRooms: Map<string, Set<string>> = new Map(); // userId -> roomIds
  private roomMembers: Map<string, Set<string>> = new Map(); // roomId -> userIds

  constructor(private readonly jwtService: JwtService) {}

  // Authenticate a client using JWT token
  authenticateClient(client: Socket, token: string): boolean {
    try {
      // Verify the JWT token
      const decoded = this.jwtService.verify(token);
      
      // Associate the client with the user
      this.connectedClients.set(client.id, {
        socketId: client.id,
        userId: decoded.sub, // Assuming 'sub' contains the user ID
      });
      
      // Join user-specific room for direct messaging
      client.join(`user-${decoded.sub}`);
      
      return true;
    } catch (error) {
      // Invalid token - disconnect the client
      client.disconnect(true);
      return false;
    }
  }

  // Handle client disconnection
  disconnectClient(client: Socket) {
    const clientInfo = this.connectedClients.get(client.id);
    if (clientInfo) {
      // Remove from connected clients
      this.connectedClients.delete(client.id);
      
      // Remove user from all rooms
      const userRooms = this.userRooms.get(clientInfo.userId);
      if (userRooms) {
        userRooms.forEach(roomId => {
          const roomMembers = this.roomMembers.get(roomId);
          if (roomMembers) {
            roomMembers.delete(clientInfo.userId);
          }
        });
        this.userRooms.delete(clientInfo.userId);
      }
    }
  }

  // Add user to a room
  async addUserToRoom(userId: string, roomId: string): Promise<void> {
    // Add room to user's rooms
    if (!this.userRooms.has(userId)) {
      this.userRooms.set(userId, new Set());
    }
    this.userRooms.get(userId).add(roomId);
    
    // Add user to room members
    if (!this.roomMembers.has(roomId)) {
      this.roomMembers.set(roomId, new Set());
    }
    this.roomMembers.get(roomId).add(userId);
  }

  // Remove user from a room
  async removeUserFromRoom(userId: string, roomId: string): Promise<void> {
    // Remove room from user's rooms
    const userRooms = this.userRooms.get(userId);
    if (userRooms) {
      userRooms.delete(roomId);
    }
    
    // Remove user from room members
    const roomMembers = this.roomMembers.get(roomId);
    if (roomMembers) {
      roomMembers.delete(userId);
    }
  }

  // Save message to database (placeholder)
  async saveMessage(data: any): Promise<void> {
    // In a real implementation, this would save the message to the database
    // For now, just log it
    console.log('Saving message:', data);
  }

  // Mark message as read (placeholder)
  async markMessageAsRead(messageId: string, userId: string): Promise<void> {
    // In a real implementation, this would update the message read status
    // For now, just log it
    console.log(`Message ${messageId} marked as read by user ${userId}`);
  }

  // Get connected users in a room
  getRoomMembers(roomId: string): string[] {
    const members = this.roomMembers.get(roomId);
    return members ? Array.from(members) : [];
  }

  // Get rooms a user is in
  getUserRooms(userId: string): string[] {
    const rooms = this.userRooms.get(userId);
    return rooms ? Array.from(rooms) : [];
  }

  // Send message to a specific user
  sendMessageToUser(userId: string, event: string, data: any): void {
    // Find the socket ID for the user
    for (const [socketId, clientInfo] of this.connectedClients.entries()) {
      if (clientInfo.userId === userId) {
        // Emit to specific socket
        // Note: In a real implementation, you'd need access to the server instance
        console.log(`Sending message to user ${userId}:`, event, data);
        break;
      }
    }
  }

  // Send message to a room
  sendMessageToRoom(roomId: string, event: string, data: any): void {
    // In a real implementation, you'd emit to the room using the server instance
    console.log(`Sending message to room ${roomId}:`, event, data);
  }

  // Broadcast message to all connected clients
  broadcastMessage(event: string, data: any): void {
    // In a real implementation, you'd broadcast to all sockets
    console.log(`Broadcasting message:`, event, data);
  }

  // Get online status for users
  getOnlineUsers(): { userId: string; socketId: string }[] {
    return Array.from(this.connectedClients.values());
  }

  // Check if user is online
  isUserOnline(userId: string): boolean {
    for (const clientInfo of this.connectedClients.values()) {
      if (clientInfo.userId === userId) {
        return true;
      }
    }
    return false;
  }
}