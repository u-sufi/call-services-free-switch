/**
 * Pagination Query Interface
 */
export interface IPaginationQuery {
  limit?: number;
  offset?: number;
}

/**
 * Pagination Result Interface
 */
export interface IPaginationResult<T> {
  rows: T[];
  count: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

/**
 * Pagination Meta Interface
 */
export interface IPaginationMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

