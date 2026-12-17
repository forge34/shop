import { ApiErrorSchema, type ApiErrorBody, type ErrorCode } from '@shop/shared';
import type { z } from 'zod';

const ApiURL =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  'http://localhost:4000';

export class ApiClientError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, body: ApiErrorBody['error']) {
    super(body.message);
    this.status = status;
    this.code = body.code;
    this.details = body.details;
  }
}

interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
}

export async function apiFetch<T extends z.ZodTypeAny>(
  path: string,
  schema: T,
  options: ApiRequestOptions = {},
): Promise<z.infer<T>> {
  const res = await fetch(`${ApiURL}${path}`, {
    credentials: 'include',
    method: options.method ?? 'GET',
    headers: { 'Content-Type': 'application/json' },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const json = (await res.json().catch(() => null)) as unknown;

  if (!res.ok) {
    const parsed = ApiErrorSchema.safeParse(json);
    if (parsed.success) {
      throw new ApiClientError(res.status, parsed.data.error);
    }
    throw new ApiClientError(res.status, {
      code: 'INTERNAL_ERROR',
      message: `Request failed (${res.status})`,
    });
  }

  const envelope = (json as { data?: unknown }) ?? {};
  const parsed = schema.safeParse(envelope.data);
  if (!parsed.success) {
    throw new Error(
      `Invalid API response for ${path}: ${parsed.error.issues.map((i) => i.message).join('; ')}`,
    );
  }
  return parsed.data;
}

export { ApiURL };
