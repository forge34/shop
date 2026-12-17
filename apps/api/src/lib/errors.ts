import type { ErrorCode } from '@shop/shared';

export class ApiError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly details?: unknown;

  constructor(status: number, code: ErrorCode, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const notFound = (what = 'Resource') =>
  new ApiError(404, 'NOT_FOUND', `${what} not found`);

export const conflict = (message: string) =>
  new ApiError(409, 'CONFLICT', message);

export const outOfStock = (message = 'Not enough stock available') =>
  new ApiError(409, 'OUT_OF_STOCK', message);
