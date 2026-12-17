import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { Route } from '@shop/shared';
import type { z } from 'zod';

type TypedRequest<T extends Route> = Request<
  z.infer<T['params']>,
  unknown,
  z.infer<T['requestBody']>,
  z.infer<T['queries']>
>;

export interface HandlerResult<T extends Route> {
  code?: number;
  message?: string;
  data?: z.infer<T['responseData']>;
}

export interface CreateHandlerOptions {
  /** HTTP status used when the handler does not return an explicit code. */
  successStatus?: number;
}

/**
 * Service-layer seam (legacy-express pattern): parse the request through the
 * route's schemas, run the typed handler, validate the result through the
 * route's responseSchema, and reply legacy-style: HTTP status taken from
 * `code`, body `{ message, data }` (code itself is not sent).
 * Handlers may instead write the response themselves (e.g. set cookies and
 * return `undefined`), or throw `ApiError` for the global error handler.
 */
export function createHandler<T extends Route>(
  route: T,
  handler: (
    req: TypedRequest<T>,
    res: Response,
  ) => Promise<HandlerResult<T> | undefined>,
  options: CreateHandlerOptions = {},
): RequestHandler {
  const successStatus = options.successStatus ?? 200;
  return async function (req: Request, res: Response, next: NextFunction) {
    try {
      const body = route.requestBody.parse(req.body ?? {});
      const params = route.params.parse(req.params);
      const query = route.queries.parse(req.query);

      const handlerResult = await handler(
        { ...req, body, params, query } as unknown as TypedRequest<T>,
        res,
      );

      if (!handlerResult) return;
      const result = route.responseSchema.parse({
        code: handlerResult.code ?? successStatus,
        message: handlerResult.message ?? 'OK',
        data: handlerResult.data,
      });

      const data = result.data
        ? route.responseData.parse(result.data)
        : result.data;

      res.status(result.code).json({ message: result.message, data });
    } catch (error) {
      next(error);
    }
  };
}
