import { Router } from 'express';
import { z } from 'zod';
import {
  listPlans,
  getMySubscription,
  cancelMySubscription,
  createPaymentOrder,
  verifyPayment,
  getPaymentHistory,
} from '../controllers/billing.controller.js';
import { requireAuth, requireDb } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = Router();

const createOrderSchema = z.object({
  planId: z.enum(['PRO', 'BUSINESS']),
});

const verifyPaymentSchema = z.object({
  orderId: z.string().min(1),
  paymentId: z.string().min(1),
  signature: z.string().min(1),
});

router.get('/plans', listPlans);
router.get('/subscriptions/me', requireDb, requireAuth, getMySubscription);
router.post('/subscriptions/cancel', requireDb, requireAuth, cancelMySubscription);
router.post(
  '/payments/create-order',
  requireDb,
  requireAuth,
  validateBody(createOrderSchema),
  createPaymentOrder
);
router.post(
  '/payments/verify',
  requireDb,
  requireAuth,
  validateBody(verifyPaymentSchema),
  verifyPayment
);
router.get('/payments/history', requireDb, requireAuth, getPaymentHistory);

export default router;
