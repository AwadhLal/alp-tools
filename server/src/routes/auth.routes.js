import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import {
  register,
  login,
  refresh,
  logout,
  logoutAll,
  getMe,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  changePassword,
  listSessions,
  revokeSession,
  googleAuthStart,
  googleAuthCallback,
} from '../controllers/auth.controller.js';
import {
  enrollMfa,
  confirmMfaEnrollment,
  verifyMfaLoginChallenge,
  disableMfa,
} from '../controllers/mfa.controller.js';
import { requireAuth, requireCsrfHeader, requireDb } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later.',
    error: { code: 'RATE_LIMITED', details: [] },
  },
});

const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(254),
    password: z.string().min(8).max(128),
    confirmPassword: z.string().min(8).max(128),
    acceptTerms: z.literal(true, {
      error: 'You must accept the Terms & Conditions',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

const emailSchema = z.object({
  email: z.string().trim().email(),
});

const verifyEmailSchema = z.object({
  token: z.string().min(16),
});

const resetPasswordSchema = z.object({
  token: z.string().min(16),
  newPassword: z.string().min(8).max(128),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().optional().default(''),
  newPassword: z.string().min(8).max(128),
});

const mfaConfirmSchema = z.object({
  code: z.string().regex(/^\d{6}$/, 'Enter a 6-digit TOTP code'),
});

const mfaVerifySchema = z.object({
  mfaChallengeToken: z.string().min(10),
  code: z.string().optional(),
  recoveryCode: z.string().optional(),
});

const mfaDisableSchema = z.object({
  password: z.string().optional().default(''),
});

router.use(requireDb);

router.post('/register', authLimiter, validateBody(registerSchema), register);
router.post('/login', authLimiter, validateBody(loginSchema), login);
router.post('/refresh', requireCsrfHeader, refresh);
router.post('/logout', requireCsrfHeader, logout);
router.post('/logout-all', requireCsrfHeader, requireAuth, logoutAll);
router.get('/me', requireAuth, getMe);

router.post('/verify-email', authLimiter, validateBody(verifyEmailSchema), verifyEmail);
router.post('/resend-verification', authLimiter, validateBody(emailSchema), resendVerification);
router.post('/forgot-password', authLimiter, validateBody(emailSchema), forgotPassword);
router.post('/reset-password', authLimiter, validateBody(resetPasswordSchema), resetPassword);
router.post('/change-password', requireAuth, validateBody(changePasswordSchema), changePassword);

router.get('/sessions', requireAuth, listSessions);
router.delete('/sessions/:id', requireAuth, revokeSession);

router.post('/mfa/enroll', requireAuth, enrollMfa);
router.post('/mfa/confirm', authLimiter, requireAuth, validateBody(mfaConfirmSchema), confirmMfaEnrollment);
router.post('/mfa/verify', authLimiter, validateBody(mfaVerifySchema), verifyMfaLoginChallenge);
router.post('/mfa/disable', requireAuth, validateBody(mfaDisableSchema), disableMfa);

router.get('/google', googleAuthStart);
router.get('/google/callback', googleAuthCallback);

export default router;
