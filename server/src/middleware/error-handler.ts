import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import type { ApiErrorBody } from '@app/shared';
import { HttpError } from '../lib/http-error';

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(HttpError.notFound(`No route for ${req.method} ${req.originalUrl}`));
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let status = 500;
  let body: ApiErrorBody = { error: { message: 'Something went wrong', code: 'internal_error' } };

  if (err instanceof HttpError) {
    status = err.status;
    body = { error: { message: err.message, code: err.code, details: err.details } };
  } else if (err instanceof ZodError) {
    status = 400;
    body = { error: { message: 'Invalid request', code: 'validation_error', details: err.issues } };
  } else if (err?.type === 'entity.parse.failed') {
    status = 400;
    body = { error: { message: 'Malformed JSON body', code: 'bad_json' } };
  }

  // Full stack for unexpected errors; one line for known upstream/config problems (502/503).
  if (!(err instanceof HttpError) || err.status === 500) console.error('[error]', err);
  else if (status >= 500) console.warn(`[warn] ${status} ${err.code}: ${err.message}`);
  res.status(status).json(body);
};
