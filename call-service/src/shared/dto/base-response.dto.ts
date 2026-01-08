/**
 * Base Response DTO
 * Standard API response format
 */
export class BaseResponseDto<T = any> {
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

  constructor(success: boolean, data?: T, error?: any, correlationId?: string) {
    this.success = success;
    this.data = data;
    this.error = error;
    this.meta = {
      timestamp: new Date().toISOString(),
      correlationId,
    };
  }

  static success<T>(data: T, correlationId?: string): BaseResponseDto<T> {
    return new BaseResponseDto(true, data, undefined, correlationId);
  }

  static error(code: string, message: string, details?: any, correlationId?: string): BaseResponseDto {
    return new BaseResponseDto(
      false,
      undefined,
      { code, message, details },
      correlationId,
    );
  }
}

