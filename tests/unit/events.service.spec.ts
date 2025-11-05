import { Test, TestingModule } from '@nestjs/testing';
import { EventsService } from '../../src/events/events.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Event } from '../../src/database/entities/event.entity';
import { User } from '../../src/database/entities/user.entity';
import { Repository } from 'typeorm';

describe('EventsService', () => {
  let service: EventsService;
  let eventRepository: Repository<Event>;
  let userRepository: Repository<User>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        {
          provide: getRepositoryToken(Event),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(User),
          useClass: Repository,
        },
      ],
    })
      .overrideProvider(getRepositoryToken(Event))
      .useValue({
        create: jest.fn(),
        save: jest.fn(),
        find: jest.fn(),
        findOne: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      })
      .overrideProvider(getRepositoryToken(User))
      .useValue({
        findOne: jest.fn(),
      })
      .compile();

    service = module.get<EventsService>(EventsService);
    eventRepository = module.get<Repository<Event>>(getRepositoryToken(Event));
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findOne', () => {
    it('should return an event by id', async () => {
      const mockEvent = {
        id: '1',
        name: 'Test Event',
        type: 'WEDDING',
        date: new Date(),
        location: 'Test Location',
      } as Event;

      jest.spyOn(eventRepository, 'findOne').mockResolvedValue(mockEvent);

      const result = await service.findOne('1');
      expect(result).toEqual(mockEvent);
      expect(eventRepository.findOne).toHaveBeenCalledWith({ 
        where: { id: '1' }, 
        relations: ['user', 'bookings'] 
      });
    });
  });
});