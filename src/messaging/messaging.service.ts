import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, Between, Brackets, In } from 'typeorm';
import { Message, MessageStatus } from '../database/entities/message.entity';
import { User } from '../database/entities/user.entity';
import { 
  CreateMessageDto, 
  UpdateMessageDto, 
  SearchMessagesDto,
  SendMessageToMultipleDto,
  MessageWithStatusDto,
  ThreadSearchDto
} from './dto/message.dto';

@Injectable()
export class MessagingService {
  constructor(
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(senderId: string, createMessageDto: CreateMessageDto): Promise<Message> {
    const sender = await this.userRepository.findOne({ where: { id: senderId } });
    if (!sender) {
      throw new Error('Sender not found');
    }

    const receiver = await this.userRepository.findOne({ where: { id: createMessageDto.receiverId } });
    if (!receiver) {
      throw new Error('Receiver not found');
    }

    const message = new Message();
    message.content = createMessageDto.content;
    message.sender = sender;
    message.receiver = receiver;
    message.status = MessageStatus.SENT;
    message.isRead = false;
    message.eventId = createMessageDto.eventId;
    
    // Handle threading
    if (createMessageDto.parentId) {
      const parent = await this.messageRepository.findOne({ where: { id: createMessageDto.parentId } });
      if (!parent) {
        throw new Error('Parent message not found');
      }
      message.parent = parent;
      message.parentId = createMessageDto.parentId;
    }
    
    // Handle attachments
    if (createMessageDto.attachments) {
      message.attachments = createMessageDto.attachments;
    }

    return await this.messageRepository.save(message);
  }

  async createMultiple(senderId: string, sendMessageToMultipleDto: SendMessageToMultipleDto): Promise<Message[]> {
    const sender = await this.userRepository.findOne({ where: { id: senderId } });
    if (!sender) {
      throw new Error('Sender not found');
    }

    const messages: Message[] = [];

    for (const receiverId of sendMessageToMultipleDto.receiverIds) {
      const receiver = await this.userRepository.findOne({ where: { id: receiverId } });
      if (!receiver) {
        // Skip invalid users or throw error based on requirements
        continue; // Skip invalid users
      }

      const message = new Message();
      message.content = sendMessageToMultipleDto.content;
      message.sender = sender;
      message.receiver = receiver;
      message.status = MessageStatus.SENT;
      message.isRead = false;
      
      // Handle threading for multiple messages
      if (sendMessageToMultipleDto.parentId) {
        const parent = await this.messageRepository.findOne({ where: { id: sendMessageToMultipleDto.parentId } });
        if (parent) {
          message.parent = parent;
          message.parentId = sendMessageToMultipleDto.parentId;
        }
      }
      
      // Handle attachments for multiple messages
      if (sendMessageToMultipleDto.attachments) {
        message.attachments = sendMessageToMultipleDto.attachments;
      }

      messages.push(await this.messageRepository.save(message));
    }

    return messages;
  }

  async findAll(): Promise<Message[]> {
    return await this.messageRepository.find({ relations: ['sender', 'receiver', 'parent'] });
  }

  async findOne(id: string): Promise<Message> {
    return await this.messageRepository.findOne({ 
      where: { id }, 
      relations: ['sender', 'receiver', 'parent'] 
    });
  }

  async findByUser(userId: string): Promise<Message[]> {
    // Get messages where user is either sender or receiver
    return await this.messageRepository.find({
      where: [
        { senderId: userId },
        { receiverId: userId }
      ],
      relations: ['sender', 'receiver', 'parent'],
      order: { createdAt: 'DESC' }
    });
  }

  async findBySender(senderId: string): Promise<Message[]> {
    return await this.messageRepository.find({ 
      where: { senderId },
      relations: ['sender', 'receiver', 'parent'],
      order: { createdAt: 'DESC' }
    });
  }

  async findByReceiver(receiverId: string): Promise<Message[]> {
    return await this.messageRepository.find({ 
      where: { receiverId },
      relations: ['sender', 'receiver', 'parent'],
      order: { createdAt: 'DESC' }
    });
  }

  async update(id: string, updateMessageDto: UpdateMessageDto): Promise<Message> {
    const message = await this.messageRepository.findOne({ where: { id } });
    if (!message) {
      throw new Error('Message not found');
    }

    // Update only if the provided fields exist in the DTO
    if (updateMessageDto.content !== undefined) {
      message.content = updateMessageDto.content;
      message.isEdited = true;
    }

    if (updateMessageDto.isRead !== undefined) {
      message.isRead = updateMessageDto.isRead;
      message.status = updateMessageDto.isRead ? MessageStatus.READ : message.status;
    }

    if (updateMessageDto.isDeleted !== undefined) {
      message.isDeleted = updateMessageDto.isDeleted;
    }

    if (updateMessageDto.parentId !== undefined) {
      if (updateMessageDto.parentId) {
        const parent = await this.messageRepository.findOne({ where: { id: updateMessageDto.parentId } });
        if (!parent) {
          throw new Error('Parent message not found');
        }
        message.parent = parent;
        message.parentId = updateMessageDto.parentId;
      } else {
        message.parentId = null;
        message.parent = null;
      }
    }

    return await this.messageRepository.save(message);
  }

  async remove(id: string): Promise<void> {
    // Soft delete instead of hard delete
    await this.messageRepository.update(id, { isDeleted: true });
  }

  async markAsRead(id: string, user: User): Promise<Message> {
    // Find the message to ensure it exists and check if the user is authorized to read it
    const message = await this.messageRepository.findOne({ where: { id } });
    if (!message) {
      throw new Error('Message not found');
    }
    
    // Only the receiver can mark a message as read
    if (message.receiverId !== user.id) {
      throw new ForbiddenException('You can only mark your own messages as read');
    }

    await this.messageRepository.update(id, { isRead: true, status: MessageStatus.READ });
    return await this.messageRepository.findOne({ where: { id }, relations: ['sender', 'receiver', 'parent'] });
  }

  async markMultipleAsRead(messageIds: string[]): Promise<void> {
    await this.messageRepository.update(
      { id: In(messageIds) },
      { isRead: true, status: MessageStatus.READ }
    );
  }

  async markConversationAsRead(userId: string, otherUserId: string): Promise<void> {
    await this.messageRepository.update(
      {
        senderId: otherUserId,
        receiverId: userId
      },
      { isRead: true, status: MessageStatus.READ }
    );
  }

  async search(searchMessagesDto: SearchMessagesDto): Promise<Message[]> {
    const queryBuilder = this.messageRepository.createQueryBuilder('message')
      .leftJoinAndSelect('message.sender', 'sender')
      .leftJoinAndSelect('message.receiver', 'receiver')
      .leftJoinAndSelect('message.parent', 'parent');

    if (searchMessagesDto.senderId) {
      queryBuilder.andWhere('message.senderId = :senderId', { senderId: searchMessagesDto.senderId });
    }

    if (searchMessagesDto.receiverId) {
      queryBuilder.andWhere('message.receiverId = :receiverId', { receiverId: searchMessagesDto.receiverId });
    }

    if (searchMessagesDto.content) {
      queryBuilder.andWhere('message.content LIKE :content', { content: `%${searchMessagesDto.content}%` });
    }

    if (searchMessagesDto.parentId) {
      queryBuilder.andWhere('message.parentId = :parentId', { parentId: searchMessagesDto.parentId });
    }

    if (searchMessagesDto.eventId) {
      queryBuilder.andWhere('message.eventId = :eventId', { eventId: searchMessagesDto.eventId });
    }

    if (searchMessagesDto.fromDate || searchMessagesDto.toDate) {
      if (searchMessagesDto.fromDate && searchMessagesDto.toDate) {
        queryBuilder.andWhere('message.createdAt BETWEEN :fromDate AND :toDate', { 
          fromDate: searchMessagesDto.fromDate, 
          toDate: searchMessagesDto.toDate 
        });
      } else if (searchMessagesDto.fromDate) {
        queryBuilder.andWhere('message.createdAt >= :fromDate', { fromDate: searchMessagesDto.fromDate });
      } else if (searchMessagesDto.toDate) {
        queryBuilder.andWhere('message.createdAt <= :toDate', { toDate: searchMessagesDto.toDate });
      }
    }

    // If no specific sender or receiver is provided, we need to make sure the query is valid
    if (!searchMessagesDto.senderId && !searchMessagesDto.receiverId) {
      throw new Error('Either senderId or receiverId must be specified for search');
    }

    return await queryBuilder
      .orderBy('message.createdAt', 'DESC')
      .getMany();
  }

  async getThread(id: string): Promise<Message[]> {
    // Get a message and all its children (replies in the thread)
    const messages: Message[] = [];
    
    // First get the thread starting messages (either the original message or messages that reply to it)
    const startMessage = await this.messageRepository.findOne({
      where: { id },
      relations: ['sender', 'receiver', 'parent']
    });
    
    if (!startMessage) {
      throw new Error('Message not found');
    }
    
    // If this message has a parent, get the root of the thread
    let rootId = id;
    if (startMessage.parentId) {
      let current = startMessage;
      while (current.parentId) {
        const parent = await this.messageRepository.findOne({ where: { id: current.parentId } });
        if (parent) {
          current = parent;
          rootId = parent.id;
        } else {
          break;
        }
      }
    }
    
    // Get the root message and its children
    const rootMessage = await this.messageRepository.findOne({
      where: { id: rootId },
      relations: ['sender', 'receiver', 'parent']
    });
    
    if (rootMessage) {
      messages.push(rootMessage);
    }
    
    // Get all messages in the thread
    const threadMessages = await this.messageRepository.find({
      where: [
        { id: rootId }, // The root message
        { parentId: rootId } // Direct replies to the root
      ],
      relations: ['sender', 'receiver', 'parent'],
      order: { createdAt: 'ASC' }
    });
    
    // Add thread messages to the result (avoiding duplicates)
    threadMessages.forEach(msg => {
      if (!messages.some(m => m.id === msg.id)) {
        messages.push(msg);
      }
    });
    
    return messages;
  }

  async getConversationWithUser(userId: string, otherUserId: string): Promise<Message[]> {
    return await this.messageRepository.createQueryBuilder('message')
      .leftJoinAndSelect('message.sender', 'sender')
      .leftJoinAndSelect('message.receiver', 'receiver')
      .leftJoinAndSelect('message.parent', 'parent')
      .where(
        new Brackets(qb => {
          qb.where('message.senderId = :userId AND message.receiverId = :otherUserId', { userId, otherUserId })
            .orWhere('message.senderId = :otherUserId AND message.receiverId = :userId', { userId, otherUserId });
        })
      )
      .andWhere('message.isDeleted = :isDeleted', { isDeleted: false })
      .orderBy('message.createdAt', 'ASC')
      .getMany();
  }

  async getUnreadCount(userId: string): Promise<number> {
    return await this.messageRepository.count({
      where: {
        receiverId: userId,
        isRead: false,
        isDeleted: false
      }
    });
  }

  async searchThreads(threadSearchDto: ThreadSearchDto): Promise<{ user: User, lastMessage: Message, unreadCount: number }[]> {
    const queryBuilder = this.messageRepository.createQueryBuilder('message')
      .leftJoinAndSelect('message.sender', 'sender')
      .leftJoinAndSelect('message.receiver', 'receiver')
      .leftJoinAndSelect('message.parent', 'parent');

    // If searching by event
    if (threadSearchDto.eventId) {
      queryBuilder.andWhere('message.eventId = :eventId', { eventId: threadSearchDto.eventId });
    }

    // If searching for conversations with a specific user
    if (threadSearchDto.conversationWithUserId) {
      queryBuilder.andWhere(
        new Brackets(qb => {
          qb.where('message.senderId = :conversationWithUserId', { conversationWithUserId: threadSearchDto.conversationWithUserId })
            .orWhere('message.receiverId = :conversationWithUserId', { conversationWithUserId: threadSearchDto.conversationWithUserId });
        })
      );
    }

    if (threadSearchDto.since) {
      queryBuilder.andWhere('message.createdAt >= :since', { since: threadSearchDto.since });
    }

    const messages = await queryBuilder
      .orderBy('message.createdAt', 'DESC')
      .getMany();

    // Group messages by conversation and get the last message for each
    const conversationsMap = new Map<string, { lastMessage: Message, participants: string[] }>();
    
    for (const message of messages) {
      // Determine the other participant in the conversation
      const otherUserId = message.senderId === threadSearchDto.conversationWithUserId 
        ? message.receiverId 
        : message.senderId;
      
      // Use a combination of user IDs to identify the conversation
      const conversationKey = [message.senderId, message.receiverId].sort().join('-');
      
      if (!conversationsMap.has(conversationKey)) {
        conversationsMap.set(conversationKey, {
          lastMessage: message,
          participants: [message.senderId, message.receiverId]
        });
      } else {
        const existing = conversationsMap.get(conversationKey);
        if (message.createdAt > existing.lastMessage.createdAt) {
          conversationsMap.set(conversationKey, {
            lastMessage: message,
            participants: [message.senderId, message.receiverId]
          });
        }
      }
    }

    const result = [];
    for (const [conversationKey, { lastMessage, participants }] of conversationsMap) {
      // Determine which participant is the "other" user (not the one searching)
      const otherUserId = participants.find(id => id !== threadSearchDto.conversationWithUserId);
      
      if (otherUserId) {
        const otherUser = await this.userRepository.findOne({ where: { id: otherUserId } });
        const unreadCount = await this.messageRepository.count({
          where: {
            senderId: otherUserId,
            receiverId: threadSearchDto.conversationWithUserId,
            isRead: false
          }
        });
        
        if (otherUser) {
          result.push({
            user: otherUser,
            lastMessage,
            unreadCount
          });
        }
      }
    }

    return result;
  }
}