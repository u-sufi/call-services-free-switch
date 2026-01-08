export * from './pagination.interface';
export * from './base-repository.interface';

/**
 * Request Context Interface
 * Stores request-scoped data (correlation ID, user, project, etc.)
 */
export interface IRequestContext {
  correlationId: string;
  projectId?: string;
  userId?: string;
  ip: string;
  userAgent: string;
  timestamp: Date;
}

/**
 * API Response Interface
 * Standardized API response format
 */
export interface IApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    timestamp: string;
    correlationId?: string;
  };
}

