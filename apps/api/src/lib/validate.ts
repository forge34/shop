/* eslint-disable @typescript-eslint/no-namespace -- Express Request augmentation */
import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny, z } from 'zod';
import { ApiError } from './errors.js';

declare global {
  namespace Express {
    interface Request {
      validated?: {
        body?: unknown;
        query?: unknown;
        params?: unknown;
      };
      admin?: { adminId: number; username: string };
      sessionId?: string;
    }
  }
}

type Infer<T> = z.infer<T>;

const parseInto = <T extends ZodTypeAny>(
  schema: T,
  value: unknown,
  part: 'body' | 'query' | 'params',
): Infer<T> => {
  const result = schema.safeParse(value ?? {});
  if (!result.success) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      'Validation failed',
      result.error.issues.map((i) => ({
        path: [part, ...i.path].join('.'),
        message: i.message,
        code: i.code,
      })),
    );
  }
  return result.data;
};

export const validateBody = <T extends ZodTypeAny>(schema: T) =>
  (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.validated = { ...req.validated, body: parseInto(schema, req.body, 'body') };
      next();
    } catch (error) {
      next(error);
    }
  };

export const validateQuery = <T extends ZodTypeAny>(schema: T) =>
  (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.validated = { ...req.validated, query: parseInto(schema, req.query, 'query') };
      next();
    } catch (error) {
      next(error);
    }
  };

export const validateParams = <T extends ZodTypeAny>(schema: T) =>
  (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.validated = { ...req.validated, params: parseInto(schema, req.params, 'params') };
      next();
    } catch (error) {
      next(error);
    }
  };

export const bodyOf = <T>(req: Request): T => req.validated?.body as T;
export const queryOf = <T>(req: Request): T => req.validated?.query as T;
export const paramsOf = <T>(req: Request): T => req.validated?.params as T;
