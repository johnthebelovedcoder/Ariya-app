import { Injectable } from '@nestjs/common';

@Injectable()
export class PaginationService {
  // Generate cursor from entity ID
  generateCursor(id: string): string {
    // In a real implementation, this would:
    // 1. Encode the ID to create a cursor
    // 2. Return the encoded cursor
    
    // For simplicity, we'll just return the ID for now
    // In production, you'd want to encode it (e.g., base64)
    return Buffer.from(id.toString()).toString('base64');
  }

  // Decode cursor to get entity ID
  decodeCursor(cursor: string): string {
    // In a real implementation, this would:
    // 1. Decode the cursor to get the ID
    // 2. Return the decoded ID
    
    // For simplicity, we'll just decode the base64 cursor
    return Buffer.from(cursor, 'base64').toString('ascii');
  }

  // Paginate entities with cursor-based pagination
  async paginate<T>(
    entities: T[],
    cursorField: keyof T,
    first: number,
    after?: string,
    before?: string,
    last?: number
  ): Promise<{
    edges: { cursor: string; node: T }[];
    pageInfo: {
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      startCursor: string | null;
      endCursor: string | null;
    };
    totalCount: number;
  }> {
    // In a real implementation, this would:
    // 1. Apply cursor-based filtering based on 'after' and 'before' cursors
    // 2. Slice the results based on 'first' and 'last' parameters
    // 3. Generate cursors for each edge
    // 4. Calculate page info
    // 5. Return formatted result

    // For demonstration, we'll implement a simplified version:
    
    let filteredEntities = [...entities]; // Make a copy
    
    // Apply 'after' cursor filtering
    if (after) {
      const afterId = this.decodeCursor(after);
      filteredEntities = filteredEntities.filter(entity => 
        entity[cursorField] > afterId
      );
    }
    
    // Apply 'before' cursor filtering
    if (before) {
      const beforeId = this.decodeCursor(before);
      filteredEntities = filteredEntities.filter(entity => 
        entity[cursorField] < beforeId
      );
    }
    
    // Apply 'first' limit
    if (first !== undefined) {
      filteredEntities = filteredEntities.slice(0, first);
    }
    
    // Apply 'last' limit (reverse and take first N, then reverse again)
    if (last !== undefined) {
      filteredEntities = filteredEntities.reverse().slice(0, last).reverse();
    }
    
    // Generate edges with cursors
    const edges = filteredEntities.map(entity => ({
      cursor: this.generateCursor(entity[cursorField] as any),
      node: entity
    }));
    
    // Calculate page info
    const totalCount = entities.length;
    const hasNextPage = entities.length > filteredEntities.length;
    const hasPreviousPage = after !== undefined;
    const startCursor = edges.length > 0 ? edges[0].cursor : null;
    const endCursor = edges.length > 0 ? edges[edges.length - 1].cursor : null;
    
    return {
      edges,
      pageInfo: {
        hasNextPage,
        hasPreviousPage,
        startCursor,
        endCursor
      },
      totalCount
    };
  }

  // Paginate with database query (more efficient for large datasets)
  async paginateDatabase<T>(
    queryBuilder: any, // TypeORM query builder or similar
    cursorField: string,
    first: number,
    after?: string,
    before?: string
  ): Promise<{
    edges: { cursor: string; node: T }[];
    pageInfo: {
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      startCursor: string | null;
      endCursor: string | null;
    };
    totalCount: number;
  }> {
    // In a real implementation, this would:
    // 1. Modify the query builder to apply cursor-based filtering
    // 2. Limit results appropriately
    // 3. Execute the query
    // 4. Calculate page info
    // 5. Return formatted result
    
    console.log(`Paginating database query with cursor field ${cursorField}`);
    
    // For demonstration, we'll return a mock result
    return {
      edges: [],
      pageInfo: {
        hasNextPage: false,
        hasPreviousPage: false,
        startCursor: null,
        endCursor: null
      },
      totalCount: 0
    };
  }

  // Create Relay-style connection object
  createConnection<T>(
    nodes: T[],
    cursorField: keyof T,
    hasNextPage: boolean = false,
    hasPreviousPage: boolean = false
  ): {
    edges: { cursor: string; node: T }[];
    pageInfo: {
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      startCursor: string | null;
      endCursor: string | null;
    };
  } {
    // Generate edges with cursors
    const edges = nodes.map(node => ({
      cursor: this.generateCursor(node[cursorField] as any),
      node
    }));
    
    // Get start and end cursors
    const startCursor = edges.length > 0 ? edges[0].cursor : null;
    const endCursor = edges.length > 0 ? edges[edges.length - 1].cursor : null;
    
    return {
      edges,
      pageInfo: {
        hasNextPage,
        hasPreviousPage,
        startCursor,
        endCursor
      }
    };
  }

  // Validate pagination arguments
  validatePaginationArgs(first?: number, last?: number, before?: string, after?: string): void {
    // Validate that first and last are not both specified
    if (first !== undefined && last !== undefined) {
      throw new Error('Cannot specify both first and last parameters');
    }
    
    // Validate that first is positive
    if (first !== undefined && first <= 0) {
      throw new Error('First parameter must be positive');
    }
    
    // Validate that last is positive
    if (last !== undefined && last <= 0) {
      throw new Error('Last parameter must be positive');
    }
    
    // Validate that before and after are not both specified
    if (before !== undefined && after !== undefined) {
      throw new Error('Cannot specify both before and after parameters');
    }
    
    // Validate maximum limit (prevent excessive data loading)
    const maxLimit = 100;
    if (first !== undefined && first > maxLimit) {
      throw new Error(`First parameter cannot exceed ${maxLimit}`);
    }
    
    if (last !== undefined && last > maxLimit) {
      throw new Error(`Last parameter cannot exceed ${maxLimit}`);
    }
  }

  // Get default pagination args
  getDefaultPaginationArgs(): { first: number } {
    return { first: 20 }; // Default to 20 items per page
  }

  // Parse cursor from request
  parseCursorFromRequest(query: any): { first?: number; after?: string; last?: number; before?: string } {
    const result: any = {};
    
    if (query.first) {
      result.first = parseInt(query.first, 10);
    }
    
    if (query.after) {
      result.after = query.after;
    }
    
    if (query.last) {
      result.last = parseInt(query.last, 10);
    }
    
    if (query.before) {
      result.before = query.before;
    }
    
    return result;
  }

  // Format response for GraphQL-style pagination
  formatGraphqlResponse<T>(
    data: T[],
    cursorField: keyof T,
    hasNextPage: boolean = false,
    hasPreviousPage: boolean = false
  ): any {
    return this.createConnection(data, cursorField, hasNextPage, hasPreviousPage);
  }

  // Format response for REST-style pagination
  formatRestResponse<T>(
    data: T[],
    page: number,
    limit: number,
    totalCount: number
  ): any {
    const totalPages = Math.ceil(totalCount / limit);
    
    return {
      data,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1
      }
    };
  }
}