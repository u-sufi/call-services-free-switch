import { IsOptional, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { APP_CONSTANTS } from '../common/constants';

/**
 * Pagination Query DTO
 * Used for paginated list endpoints
 */
export class PaginationDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(APP_CONSTANTS.MAX_PAGE_SIZE)
  limit?: number = APP_CONSTANTS.DEFAULT_PAGE_SIZE;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number = 0;
}

/**
 * Paginated Response DTO
 * Standard format for paginated responses
 */
export class PaginatedResponseDto<T> {
  rows: T[];
  count: number;
  limit: number;
  offset: number;
  hasMore: boolean;

  constructor(rows: T[], count: number, limit: number, offset: number) {
    this.rows = rows;
    this.count = count;
    this.limit = limit;
    this.offset = offset;
    this.hasMore = offset + rows.length < count;
  }
}

