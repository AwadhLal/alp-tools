import { Router } from 'express';
import { z } from 'zod';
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

const settingsSchema = z.object({
  maintenanceMode: z.boolean().optional(),
  announcementBanner: z.string().trim().max(300).optional(),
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
