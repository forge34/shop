import type { CookieOptions, NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ApiError } from './errors.js';

/* eslint-disable @typescript-eslint/no-namespace -- Express Request augmentation */
declare global {
  namespace Express {
    interface Request {
      admin?: { adminId: number; username: string };
    }
  }
}

export const ADMIN_COOKIE = 'admin_token';
export const CART_COOKIE = 'session_id';

const TOKEN_TTL_SECONDS = 8 * 60 * 60;
const CART_TTL_MS = 30 * 24 * 60 * 60 * 1000;

interface AdminTokenPayload {
  username: string;
  sub: string;
}

export function cookieOptions(nodeEnv: string, maxAge: number): CookieOptions {
  const production = nodeEnv === 'production';
  return {
    httpOnly: true,
    path: '/',
    maxAge,
    sameSite: production ? 'none' : 'lax',
    secure: production,
  };
}

export function signAdminToken(
  secret: string,
  admin: { adminId: number; username: string },
): string {
  return jwt.sign({ username: admin.username }, secret, {
    subject: String(admin.adminId),
    expiresIn: TOKEN_TTL_SECONDS,
  });
}

export function makeRequireAdmin(secret: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const token = req.cookies?.[ADMIN_COOKIE] as string | undefined;
    if (!token) {
      return next(
        new ApiError(401, 'UNAUTHENTICATED', 'Authentication required'),
      );
    }
    try {
      const decoded = jwt.verify(token, secret) as AdminTokenPayload;
      req.admin = {
        adminId: Number(decoded.sub),
        username: decoded.username,
      };
      next();
    } catch {
      next(new ApiError(401, 'UNAUTHENTICATED', 'Invalid or expired token'));
    }
  };
}

export const cartCookieOptions = (nodeEnv: string) =>
  cookieOptions(nodeEnv, CART_TTL_MS);
