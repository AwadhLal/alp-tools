import { Router } from 'express';
import { z } from 'zod';
import {
  listFavorites,
  addFavorite,
  removeFavorite,
  listHistory,
  clearHistory,
  deleteHistoryItem,
  recordToolUsage,
  listNotifications,
} from '../controllers/activity.controller.js';
import { optionalAuth, requireAuth, requireDb } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = Router();

const usageSchema = z.object({
  eventId: z.string().trim().min(8).max(100),
  status: z.enum(['started', 'completed', 'failed']).default('completed'),
  durationMs: z.number().min(0).max(3600000).default(0),
  anonymousSessionId: z.string().trim().max(100).optional(),
});

router.post('/tools/:slug/usage', requireDb, optionalAuth, validateBody(usageSchema), recordToolUsage);

router.get('/favorites', requireDb, requireAuth, listFavorites);
router.post('/favorites/:toolId', requireDb, requireAuth, addFavorite);
router.delete('/favorites/:toolId', requireDb, requireAuth, removeFavorite);

router.get('/history', requireDb, requireAuth, listHistory);
router.delete('/history', requireDb, requireAuth, clearHistory);
router.delete('/history/:id', requireDb, requireAuth, deleteHistoryItem);

router.get('/notifications', requireDb, requireAuth, listNotifications);

export default router;
