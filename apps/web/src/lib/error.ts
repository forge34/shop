import type { ErrorCode } from '@shop/shared';

export interface ApiErrorResponse {
  code?: ErrorCode;
  message?: string;
  details?: unknown;
  status?: number;
}

export class ApiError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: unknown;
  readonly data: ApiErrorResponse;

  constructor(data: ApiErrorResponse) {
    super(data.message ?? 'API Error');
    this.name = 'ApiError';
    this.data = data;
    this.code = data.code ?? 'INTERNAL_ERROR';
    this.status = data.status ?? 500;
    this.details = data.details;
  }
}
