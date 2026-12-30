import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import pinoHttp from 'pino-http';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { requestIdMiddleware } from './middlewares/requestId.js';
import { notFoundHandler, errorHandler } from './middlewares/errorHandler.js';
import healthRoutes from './routes/health.routes.js';
import catalogRoutes from './routes/catalog.routes.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import activityRoutes from './routes/activity.routes.js';
import adminRoutes from './routes/admin.routes.js';
import publicContentRoutes from './routes/publicContent.routes.js';
import businessRoutes from './routes/business.routes.js';
import aiRoutes from './routes/ai.routes.js';
import billingRoutes from './routes/billing.routes.js';
import processingRoutes from './routes/processing.routes.js';
import { handleRazorpayWebhook } from './controllers/billing.controller.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(requestIdMiddleware);
  app.use(
    pinoHttp({
      logger,
      customProps: (req) => ({ requestId: req.id }),
    })
  );

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'blob:'],
          connectSrc: ["'self'", ...env.allowedOrigins],
        },
      },
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        const err = new Error('Origin not allowed by CORS');
        err.statusCode = 403;
        err.code = 'CORS_FORBIDDEN';
        return callback(err);
      },
      credentials: true,
      exposedHeaders: [
        'X-Original-Size',
        'X-Processed-Size',
        'X-Saved-Percent',
        'X-Engine',
        'X-Image-Width',
        'X-Image-Height',
      ],
    })
  );

  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 300,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        message: 'Too many requests, please try again later.',
        error: { code: 'RATE_LIMITED', details: [] },
      },
    })
  );

  app.use(cookieParser());

  // Raw body required for Razorpay webhook HMAC verification
  app.post(
    '/api/v1/webhooks/razorpay',
    express.raw({ type: 'application/json', limit: '256kb' }),
    handleRazorpayWebhook
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));

  app.use('/api/v1', healthRoutes);
  app.use('/api/v1', catalogRoutes);
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/users', userRoutes);
  app.use('/api/v1/admin', adminRoutes);
  app.use('/api/v1/business', businessRoutes);
  app.use('/api/v1/ai', aiRoutes);
  app.use('/api/v1/processing', processingRoutes);
  app.use('/api/v1', billingRoutes);
  app.use('/api/v1', publicContentRoutes);
  app.use('/api/v1', activityRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
