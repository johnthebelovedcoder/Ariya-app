import { Test, TestingModule } from '@nestjs/testing';
import { PaginationService } from '../../src/infrastructure/pagination.service';

describe('PaginationService', () => {
  let service: PaginationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PaginationService],
    }).compile();

    service = module.get<PaginationService>(PaginationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateCursor', () => {
    it('should generate a cursor from an ID', () => {
      const id = '123';
      const cursor = service.generateCursor(id);
      
      expect(cursor).toBeDefined();
      expect(typeof cursor).toBe('string');
    });
  });

  describe('decodeCursor', () => {
    it('should decode a cursor to get the original ID', () => {
      const originalId = '123';
      const cursor = service.generateCursor(originalId);
      const decodedId = service.decodeCursor(cursor);
      
      expect(decodedId).toBe(originalId);
    });
  });

  describe('paginate', () => {
    it('should paginate entities correctly', async () => {
      const entities = [
        { id: '1', name: 'Entity 1' },
        { id: '2', name: 'Entity 2' },
        { id: '3', name: 'Entity 3' },
        { id: '4', name: 'Entity 4' },
        { id: '5', name: 'Entity 5' },
      ];
      
      const result = await service.paginate(entities, 'id', 3);
      
      expect(result.edges).toHaveLength(3);
      expect(result.pageInfo.hasNextPage).toBe(true);
      expect(result.pageInfo.hasPreviousPage).toBe(false);
      expect(result.totalCount).toBe(entities.length);
    });

    it('should handle pagination with after cursor', async () => {
      const entities = [
        { id: '1', name: 'Entity 1' },
        { id: '2', name: 'Entity 2' },
        { id: '3', name: 'Entity 3' },
        { id: '4', name: 'Entity 4' },
        { id: '5', name: 'Entity 5' },
      ];
      
      const afterCursor = service.generateCursor('2');
      const result = await service.paginate(entities, 'id', 3, afterCursor);
      
      expect(result.edges).toHaveLength(3);
      expect(result.edges[0].node.id).toBe('3');
    });

    it('should handle pagination with before cursor', async () => {
      const entities = [
        { id: '1', name: 'Entity 1' },
        { id: '2', name: 'Entity 2' },
        { id: '3', name: 'Entity 3' },
        { id: '4', name: 'Entity 4' },
        { id: '5', name: 'Entity 5' },
      ];
      
      const beforeCursor = service.generateCursor('4');
      const result = await service.paginate(entities, 'id', 3, undefined, beforeCursor);
      
      expect(result.edges).toHaveLength(3);
      expect(result.edges[2].node.id).toBe('3');
    });
  });

  describe('validatePaginationArgs', () => {
    it('should validate valid pagination arguments', () => {
      expect(() => service.validatePaginationArgs(10)).not.toThrow();
    });

    it('should throw error for negative first parameter', () => {
      expect(() => service.validatePaginationArgs(-5)).toThrow();
    });

    it('should throw error for zero first parameter', () => {
      expect(() => service.validatePaginationArgs(0)).toThrow();
    });

    it('should throw error for both first and last parameters', () => {
      expect(() => service.validatePaginationArgs(10, 5)).toThrow();
    });

    it('should throw error for both before and after parameters', () => {
      expect(() => service.validatePaginationArgs(undefined, undefined, 'cursor1', 'cursor2')).toThrow();
    });

    it('should throw error for exceeding maximum limit', () => {
      expect(() => service.validatePaginationArgs(150)).toThrow();
    });
  });

  describe('createConnection', () => {
    it('should create a connection object', () => {
      const nodes = [
        { id: '1', name: 'Node 1' },
        { id: '2', name: 'Node 2' },
      ];
      
      const connection = service.createConnection(nodes, 'id');
      
      expect(connection.edges).toHaveLength(2);
      expect(connection.pageInfo).toBeDefined();
      expect(connection.pageInfo.startCursor).toBeDefined();
      expect(connection.pageInfo.endCursor).toBeDefined();
    });
  });
});