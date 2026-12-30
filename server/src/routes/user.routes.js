import { Router } from 'express';
import { z } from 'zod';
import {
  getProfile,
  updateProfile,
  updatePreferences,
  exportAccountData,
  deleteAccount,
} from '../controllers/user.controller.js';
import { requireAuth, requireDb } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = Router();

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100),
});

const updatePreferencesSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).optional(),
  language: z.enum(['en', 'hi']).optional(),
  currency: z.string().trim().min(3).max(10).optional(),
});

const deleteAccountSchema = z.object({
  password: z.string().optional().default(''),
});

router.use(requireDb, requireAuth);

router.get('/me', getProfile);
router.patch('/me', validateBody(updateProfileSchema), updateProfile);
router.patch('/me/preferences', validateBody(updatePreferencesSchema), updatePreferences);
router.get('/me/export', exportAccountData);
router.delete('/me', validateBody(deleteAccountSchema), deleteAccount);

export default router;
