import { Router } from 'express';
import { isDatabaseReady } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

const router = Router();

router.get('/health', (_req, res) => {
  return sendSuccess(res, {
    message: 'Service is healthy',
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
    },
  });
});

router.get('/ready', (_req, res) => {
  const dbReady = isDatabaseReady();
  if (!dbReady) {
    return sendError(res, {
      statusCode: 503,
      message: 'Database not connected',
      code: 'SERVICE_UNAVAILABLE',
      details: [{ dependency: 'database', status: 'disconnected' }],
    });
  }

  return sendSuccess(res, {
    message: 'Service is ready',
    data: {
      status: 'ready',
      database: 'connected',
    },
  });
});

export default router;
