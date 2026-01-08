import { IPaginationQuery, IPaginationResult } from './pagination.interface';

/**
 * Base Repository Interface
 * Defines common CRUD operations for all repositories
 */
export interface IBaseRepository<T, CreateDto, UpdateDto> {
  /**
   * Create a new entity
   */
  create(data: CreateDto): Promise<T>;

  /**
   * Find entity by ID
   */
  findById(id: string): Promise<T | null>;

  /**
   * Find all entities with pagination
   */
  findAll(query: IPaginationQuery): Promise<IPaginationResult<T>>;

  /**
   * Update entity by ID
   */
  update(id: string, data: UpdateDto): Promise<T>;

  /**
   * Delete entity by ID
   */
  delete(id: string): Promise<void>;

  /**
   * Check if entity exists
   */
  exists(id: string): Promise<boolean>;
}

