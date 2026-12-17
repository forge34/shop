import { z } from 'zod';

type Method = 'POST' | 'GET' | 'DELETE' | 'PUT' | 'PATCH';

type ExtractParams<P extends string> =
  P extends `${string}/:${infer Param}/${infer Rest}`
    ? Param | ExtractParams<Rest>
    : P extends `${string}/:${infer Param}`
      ? Param
      : never;

export type RouteConfig<
  Path extends string,
  B extends z.ZodTypeAny,
  R extends z.ZodTypeAny,
  P extends z.ZodTypeAny,
  Q extends z.ZodTypeAny,
> = {
  method: Method;
  path: Path;
  requestBody: B;
  params: P;
  queries: Q;
  responseData: R;
};

export const createRoute = <
  Path extends string,
  B extends z.ZodTypeAny,
  R extends z.ZodTypeAny,
  P extends z.ZodObject<{ [K in ExtractParams<Path>]: z.ZodTypeAny }>,
  Q extends z.ZodTypeAny,
>(
  config: RouteConfig<Path, B, R, P, Q>,
) => {
  const responseSchema = z.object({
    code: z.number(),
    message: z.string(),
    data: config.responseData.optional(),
  });

  return {
    ...config,
    responseSchema,
  };
};

export type Route = ReturnType<typeof createRoute>;
