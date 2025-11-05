import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { WebsocketService } from './websocket.service';

@WebSocketGateway({
  cors: {
    origin: '*', // In production, restrict this to your domain
    credentials: true,
  },
})
export class WebsocketGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private logger: Logger = new Logger('WebsocketGateway');

  constructor(private readonly websocketService: WebsocketService) {}

  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway initialized');
  }

  handleConnection(client: Socket, ...args: any[]) {
    this.logger.log(`Client connected: ${client.id}`);
    
    // Authenticate the client (in a real implementation, verify JWT token)
    const token = client.handshake.auth.token;
    if (token) {
      // Verify token and associate user with socket
      this.websocketService.authenticateClient(client, token);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    
    // Clean up client resources
    this.websocketService.disconnectClient(client);
  }

  // Message events
  @SubscribeMessage('message')
  async handleMessage(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {    
    // Broadcast message to room
    this.server.to(data.roomId).emit('message', {
      ...data,
      senderId: client.id,
      timestamp: new Date(),
    });
    
    // Save message to database
    await this.websocketService.saveMessage(data);
  }

  // Join room event
  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @MessageBody() data: { roomId: string; userId: string },
    @ConnectedSocket() client: Socket,
  ) {    
    // Join the room
    client.join(data.roomId);
    
    // Notify others in the room
    client.to(data.roomId).emit('userJoined', {
      userId: data.userId,
      roomId: data.roomId,
      timestamp: new Date(),
    });
    
    // Update user's room membership
    await this.websocketService.addUserToRoom(data.userId, data.roomId);
  }

  // Leave room event
  @SubscribeMessage('leaveRoom')
  async handleLeaveRoom(
    @MessageBody() data: { roomId: string; userId: string },
    @ConnectedSocket() client: Socket,
  ) {    
    // Leave the room
    client.leave(data.roomId);
    
    // Notify others in the room
    client.to(data.roomId).emit('userLeft', {
      userId: data.userId,
      roomId: data.roomId,
      timestamp: new Date(),
    });
    
    // Update user's room membership
    await this.websocketService.removeUserFromRoom(data.userId, data.roomId);
  }

  // Typing indicator event
  @SubscribeMessage('typing')
  handleTyping(
    @MessageBody() data: { roomId: string; userId: string; isTyping: boolean },
    @ConnectedSocket() client: Socket,
  ) {    
    // Broadcast typing status to room
    client.to(data.roomId).emit('typing', {
      userId: data.userId,
      isTyping: data.isTyping,
      timestamp: new Date(),
    });
  }

  // Read receipt event
  @SubscribeMessage('markAsRead')
  async handleMarkAsRead(
    @MessageBody() data: { messageId: string; userId: string },
    @ConnectedSocket() client: Socket,
  ) {    
    // Update message read status
    await this.websocketService.markMessageAsRead(data.messageId, data.userId);
    
    // Notify sender that message was read
    this.server.emit('messageRead', {
      messageId: data.messageId,
      userId: data.userId,
      timestamp: new Date(),
    });
  }

  // Notification event
  @SubscribeMessage('notification')
  handleNotification(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {    
    // Broadcast notification to specific user
    this.server.to(`user-${data.userId}`).emit('notification', {
      ...data,
      timestamp: new Date(),
    });
  }

  // Real-time updates for events
  @SubscribeMessage('eventUpdate')
  handleEventUpdate(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {    
    // Broadcast event update to interested parties
    this.server.to(`event-${data.eventId}`).emit('eventUpdated', {
      ...data,
      timestamp: new Date(),
    });
  }

  // Real-time updates for bookings
  @SubscribeMessage('bookingUpdate')
  handleBookingUpdate(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {    
    // Broadcast booking update to interested parties
    this.server.to(`booking-${data.bookingId}`).emit('bookingUpdated', {
      ...data,
      timestamp: new Date(),
    });
  }

  // Real-time updates for payments
  @SubscribeMessage('paymentUpdate')
  handlePaymentUpdate(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {    
    // Broadcast payment update to interested parties
    this.server.to(`payment-${data.paymentId}`).emit('paymentUpdated', {
      ...data,
      timestamp: new Date(),
    });
  }
}