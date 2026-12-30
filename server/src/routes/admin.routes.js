import { URL } from 'node:url';
import { Router } from 'express';
import { z } from 'zod';
import {
  ANNOUNCEMENT_CTA_MAX,
  ANNOUNCEMENT_MESSAGE_MAX,
  ANNOUNCEMENT_TYPES,
  sanitizeAnnouncementUrl,
} from '@alp-tools/shared';
import {
  getOverview,
  getAnalytics,
  listUsers,
  updateUserStatus,
  updateUserRole,
  listAdminTools,
  updateAdminToolStatus,
  getAdminAiUsage,
  listAdminCategories,
  listFeedback,
  updateFeedbackStatus,
  listContactMessages,
  updateContactStatus,
  listAdminBlogPosts,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
  getSettings,
  updateSettings,
  listAuditLogs,
  getSystemHealth,
  listAdminPayments,
  listAdminSubscriptions,
  listAdvertisements,
  updateAdvertisement,
} from '../controllers/admin.controller.js';
import { requireAdminMfa, requireAuth, requireDb, requireRole } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = Router();

const userStatusSchema = z.object({
  accountStatus: z.enum(['ACTIVE', 'SUSPENDED', 'DELETED']),
});

const userRoleSchema = z.object({
  role: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']),
});

const feedbackStatusSchema = z.object({
  status: z.enum(['PENDING', 'REVIEWED', 'RESOLVED']),
});

const contactStatusSchema = z.object({
  status: z.enum(['NEW', 'IN_PROGRESS', 'RESOLVED']),
});

const blogCreateSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  excerpt: z.string().trim().min(10).max(400),
  content: z.string().trim().min(20).max(50000),
  tags: z.array(z.string().trim().max(40)).optional().default([]),
  seoTitle: z.string().trim().max(180).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
});

const blogUpdateSchema = blogCreateSchema.partial();

const safeHttpUrl = z
  .string()
  .trim()
  .max(300)
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'Enter a valid http(s) URL or leave empty' }
  );

const safeEmailField = z
  .string()
  .trim()
  .max(254)
  .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.replace(/^mailto:/i, '').trim()), {
    message: 'Enter a valid email address or leave empty',
  });

const safeWhatsappField = z
  .string()
  .trim()
  .max(120)
  .refine(
    (val) => {
      if (!val) return true;
      if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(val)) return true;
      const digits = val.replace(/[^\d]/g, '');
      return digits.length >= 8 && digits.length <= 15 && /^[+\d\s-]+$/.test(val);
    },
    { message: 'Enter a valid https://wa.me/... link or phone number' }
  );

const socialProfilesSchema = z
  .object({
    github: safeHttpUrl.optional().default(''),
    linkedin: safeHttpUrl.optional().default(''),
    youtube: safeHttpUrl.optional().default(''),
    instagram: safeHttpUrl.optional().default(''),
    facebook: safeHttpUrl.optional().default(''),
    x: safeHttpUrl.optional().default(''),
    email: safeEmailField.optional().default(''),
    whatsapp: safeWhatsappField.optional().default(''),
  })
  .partial();

const optionalDateField = z
  .string()
  .trim()
  .max(64)
  .refine((val) => !val || !Number.isNaN(Date.parse(val)), {
    message: 'Enter a valid date and time or leave empty',
  });

const safeAnnouncementCtaUrl = z
  .string()
  .trim()
  .max(300)
  .refine((val) => !val || Boolean(sanitizeAnnouncementUrl(val)), {
    message: 'Enter a valid http(s) URL or internal /path, or leave empty',
  });

const announcementSchema = z
  .object({
    enabled: z.boolean().default(false),
    message: z.string().trim().max(ANNOUNCEMENT_MESSAGE_MAX).default(''),
    type: z.enum(ANNOUNCEMENT_TYPES).default('info'),
    ctaText: z.string().trim().max(ANNOUNCEMENT_CTA_MAX).optional().default(''),
    ctaUrl: safeAnnouncementCtaUrl.optional().default(''),
    dismissible: z.boolean().optional().default(true),
    startsAt: optionalDateField.optional().default(''),
    expiresAt: optionalDateField.optional().default(''),
  })
  .superRefine((val, ctx) => {
    if (val.enabled && !val.message) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['message'],
        message: 'Announcement message is required when announcement is enabled',
      });
    }
    if (val.ctaText && !val.ctaUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ctaUrl'],
        message: 'Action URL is required when action button text is provided',
      });
    }
    if (val.ctaUrl && !val.ctaText) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ctaText'],
        message: 'Action button text is required when action URL is provided',
      });
    }
    if (val.startsAt && val.expiresAt) {
      const startMs = Date.parse(val.startsAt);
      const endMs = Date.parse(val.expiresAt);
      if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs < startMs) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['expiresAt'],
          message: 'Expiry date must be later than start date',
        });
      }
    }
  });

export const settingsSchema = z.object({
  maintenanceMode: z.boolean().optional(),
  announcementBanner: z.string().trim().max(ANNOUNCEMENT_MESSAGE_MAX).optional(),
  announcement: announcementSchema.optional(),
  appVersion: z
    .string()
    .trim()
    .min(1)
    .max(32)
    .regex(/^[0-9]+\.[0-9]+\.[0-9]+([.-][0-9A-Za-z.-]+)?$/, 'Use semantic version e.g. 1.0.0')
    .optional(),
  footerDescription: z.string().trim().max(400).optional(),
  supportEmail: safeEmailField.optional(),
  officialSocials: socialProfilesSchema.optional(),
  founderSocials: socialProfilesSchema.optional(),
  socialVisibility: z
    .object({
      showOfficialSocials: z.boolean().optional(),
      showFounderSocials: z.boolean().optional(),
    })
    .optional(),
});

const adUpdateSchema = z.object({
  slotId: z.string().trim().max(64).optional(),
  isActive: z.boolean().optional(),
});

const toolStatusSchema = z.object({
  status: z.enum(['active', 'disabled', 'maintenance']),
});

router.use(requireDb, requireAuth, requireRole('ADMIN', 'SUPER_ADMIN'), requireAdminMfa);

router.get('/overview', getOverview);
router.get('/analytics', getAnalytics);

router.get('/users', listUsers);
router.patch('/users/:id/status', validateBody(userStatusSchema), updateUserStatus);
router.patch(
  '/users/:id/role',
  requireRole('SUPER_ADMIN'),
  validateBody(userRoleSchema),
  updateUserRole
);

router.get('/tools', listAdminTools);
router.patch('/tools/:id/status', validateBody(toolStatusSchema), updateAdminToolStatus);
router.get('/ai-usage', getAdminAiUsage);
router.get('/categories', listAdminCategories);

router.get('/feedback', listFeedback);
router.patch('/feedback/:id', validateBody(feedbackStatusSchema), updateFeedbackStatus);

router.get('/contact', listContactMessages);
router.patch('/contact/:id', validateBody(contactStatusSchema), updateContactStatus);

router.get('/blog', listAdminBlogPosts);
router.post('/blog', validateBody(blogCreateSchema), createBlogPost);
router.patch('/blog/:id', validateBody(blogUpdateSchema), updateBlogPost);
router.delete('/blog/:id', deleteBlogPost);

router.get('/settings', getSettings);
router.patch('/settings', validateBody(settingsSchema), updateSettings);

router.get('/audit-logs', listAuditLogs);
router.get('/system-health', getSystemHealth);
router.get('/payments', listAdminPayments);
router.get('/subscriptions', listAdminSubscriptions);
router.get('/advertisements', listAdvertisements);
router.patch('/advertisements/:id', validateBody(adUpdateSchema), updateAdvertisement);

export default router;
