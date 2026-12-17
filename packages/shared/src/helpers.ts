import type { z } from 'zod';
import type { Route } from './route/routeConfig.js';

export type ResponseSchema<T extends Route> = z.infer<T['responseSchema']>;
export type RequestBody<T extends Route> = z.infer<T['requestBody']>;
export type RequestParams<T extends Route> = z.infer<T['params']>;
export type RequestQueries<T extends Route> = z.infer<T['queries']>;
export type ResponseData<T extends Route> = z.infer<T['responseData']>;
