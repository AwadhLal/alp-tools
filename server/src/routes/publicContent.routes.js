import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import {
  listPublishedBlogPosts,
  getPublishedBlogPostBySlug,
  submitContactMessage,
  submitFeedback,
  getPublicSiteSettings,
  getActiveAdPlacements,
  getPublicIntegrationsStatus,
} from '../controllers/publicContent.controller.js';
import { optionalAuth, requireDb } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = Router();

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(3).max(180),
  message: z.string().trim().min(10).max(3000),
});

const feedbackSchema = z.object({
  toolId: z.string().trim().max(80).optional(),
  rating: z.number().int().min(1).max(5).optional(),
  message: z.string().trim().min(5).max(2000),
});

router.get('/blog', listPublishedBlogPosts);
router.get('/blog/:slug', getPublishedBlogPostBySlug);
router.post('/contact', formLimiter, requireDb, validateBody(contactSchema), submitContactMessage);
router.post(
  '/feedback',
  formLimiter,
  requireDb,
  optionalAuth,
  validateBody(feedbackSchema),
  submitFeedback
);
router.get('/site/public-settings', getPublicSiteSettings);
router.get('/site/ads', getActiveAdPlacements);
router.get('/site/integrations-status', getPublicIntegrationsStatus);

export default router;
