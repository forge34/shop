import cors from 'cors';
import cookieParser from 'cookie-parser';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import type { PrismaClient } from '@shop/db/client';
import { ApiError } from './lib/errors.js';
import { adminRouter } from './routes/admin.js';
import { cartRouter } from './routes/cart.js';
import { categoriesRouter } from './routes/categories.js';
import { productsRouter } from './routes/products.js';
import { z } from 'zod';
import { Prisma } from '@shop/db/client';

export interface AppDeps {
  prisma: PrismaClient;
  jwtSecret: string;
  nodeEnv?: string;
  clientUrl?: string;
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (error instanceof ApiError) {
    res.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.details !== undefined ? { details: error.details } : {}),
      },
    });
    return;
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    res.status(409).json({
      error: { code: 'CONFLICT', message: 'Resource already exists' },
    });
    return;
  }
  if (error instanceof z.ZodError) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: error.issues,
      },
    });
    return;
  }
  console.error(error);
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Internal server error' },
  });
}

export function createApp(deps: AppDeps): Express {
  const nodeEnv = deps.nodeEnv ?? process.env.NODE_ENV ?? 'development';
  const app = express();

  app.use(
    cors({
      origin: deps.clientUrl ? [deps.clientUrl, 'http://localhost:5173'] : true,
      credentials: true,
    }),
  );
  app.use(express.json());
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => {
    res.json({ data: { status: 'ok' } });
  });

  app.use('/api/categories', categoriesRouter(deps.prisma));
  app.use('/api/products', productsRouter(deps.prisma));
  app.use('/api/cart', cartRouter(deps.prisma, nodeEnv));
  app.use(
    '/api/admin',
    adminRouter(deps.prisma, { jwtSecret: deps.jwtSecret, nodeEnv }),
  );

  app.use((_req, res) => {
    res.status(404).json({
      error: { code: 'NOT_FOUND', message: 'Route not found' },
    });
  });

  app.use(errorHandler);

  return app;
}
