import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req, res) {
  return sendError(res, {
    statusCode: 404,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    code: 'NOT_FOUND',
  });
}

export function errorHandler(err, req, res, _next) {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return sendError(res, {
      statusCode: 413,
      message: 'Uploaded file exceeds the maximum allowed size.',
      code: 'FILE_TOO_LARGE',
    });
  }
  const statusCode = err.statusCode || 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    logger.error({ err, requestId: req.id }, 'Unhandled server error');
  }

  return sendError(res, {
    statusCode,
    message:
      isServerError && env.NODE_ENV === 'production'
        ? 'An unexpected error occurred'
        : err.message || 'Internal server error',
    code: err.code || (isServerError ? 'INTERNAL_ERROR' : 'BAD_REQUEST'),
    details: Array.isArray(err.details) ? err.details : [],
  });
}
