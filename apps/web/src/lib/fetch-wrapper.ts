import { ApiErrorSchema, type Route } from '@shop/shared';
import type { z } from 'zod';
import { ApiError } from './error.js';

const ApiURL =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  'http://localhost:4000';

function generatePath(path: string, params: Record<string, unknown>) {
  let newPath = path;
  Object.keys(params).forEach((k) => {
    newPath = newPath.replace(`:${k}`, String(params[k]));
  });
  return newPath;
}

interface FetchOptions<T extends Route> {
  body?: z.infer<T['requestBody']>;
  params: z.infer<T['params']>;
  query?: z.input<T['queries']>;
}

export async function apiFetch<T extends Route>(
  route: T,
  options: FetchOptions<T>,
): Promise<{
  message: string;
  status: number;
  data: z.infer<T['responseData']>;
}> {
  const { body, params, query } = options;
  if (!ApiURL) {
    throw new ApiError({ message: 'Configuration Error: VITE_API_URL is not defined' });
  }

  const bodyData =
    body === undefined ? undefined : route.requestBody.parse(body);

  const url = new URL(generatePath(route.path, params), ApiURL);
  if (query) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(query as Record<string, unknown>)) {
      if (value !== undefined && value !== null) search.set(key, String(value));
    }
    const qs = search.toString();
    if (qs) url.search = qs;
  }

  const res = await fetch(url, {
    credentials: 'include',
    method: route.method,
    headers: { 'Content-Type': 'application/json' },
    body:
      bodyData === undefined || route.method === 'GET'
        ? undefined
        : JSON.stringify(bodyData),
  });

  const parsedJson: unknown = await res.json().catch(() => null);

  if (res.ok) {
    // Legacy wire body is { message, data }; code is the HTTP status.
    const withCode =
      parsedJson && typeof parsedJson === 'object' && !('code' in parsedJson)
        ? { ...(parsedJson as Record<string, unknown>), code: res.status }
        : parsedJson;
    const result = route.responseSchema.parse(withCode);
    const data =
      result.data === undefined
        ? (undefined as z.infer<T['responseData']>)
        : (route.responseData.parse(result.data) as z.infer<T['responseData']>);
    return { message: result.message, status: res.status, data };
  }

  const parsedError = ApiErrorSchema.safeParse(parsedJson);
  if (parsedError.success) {
    throw new ApiError({ ...parsedError.data.error, status: res.status });
  }
  throw new ApiError({ message: res.statusText, status: res.status });
}

export { ApiURL };
