import { TOOL_CATEGORIES, TOOL_REGISTRY, normalizeAnnouncement } from '@alp-tools/shared';
import { env } from '../config/env.js';
import { isDatabaseReady } from '../config/db.js';
import { SUBSCRIPTION_PLANS } from '../constants/plans.js';
import { getUtcDayBounds } from '../services/aiQuota.service.js';
import { collectIntegrationDiagnostics } from '../services/integrationHealth.service.js';
import { loadResolvedSiteSettings } from '../services/siteSettings.service.js';
import { User } from '../models/User.js';
import { ToolUsage } from '../models/ToolUsage.js';
import { UsageQuota } from '../models/UsageQuota.js';
import { Feedback } from '../models/Feedback.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { BlogPost } from '../models/BlogPost.js';
import { AuditLog } from '../models/AuditLog.js';
import { SiteSetting } from '../models/SiteSetting.js';
import { Advertisement } from '../models/Advertisement.js';
import { Payment } from '../models/Payment.js';
import { Subscription } from '../models/Subscription.js';
import { recordAuditLog } from '../services/audit.service.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export async function getOverview(_req, res, next) {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [totalUsers, activeUsers30d, totalToolRuns, pendingFeedback, openContacts, topTools] =
      await Promise.all([
        User.countDocuments({ accountStatus: { $ne: 'DELETED' } }),
        User.countDocuments({ lastLoginAt: { $gte: thirtyDaysAgo }, accountStatus: 'ACTIVE' }),
        ToolUsage.countDocuments(),
        Feedback.countDocuments({ status: 'PENDING' }),
        ContactMessage.countDocuments({ status: 'NEW' }),
        ToolUsage.aggregate([
          { $group: { _id: '$toolId', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 5 },
        ]),
      ]);

    return sendSuccess(res, {
      message: 'Admin overview fetched',
      data: {
        totalUsers,
        activeUsers30d,
        totalToolRuns,
        pendingFeedback,
        openContacts,
        activeToolsCount: TOOL_REGISTRY.filter((t) => t.status === 'active').length,
        topTools: topTools.map((t) => ({ toolId: t._id, count: t.count })),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAnalytics(_req, res, next) {
  try {
    const byTool = await ToolUsage.aggregate([
      {
        $group: {
          _id: { toolId: '$toolId', status: '$status' },
          count: { $sum: 1 },
          avgDurationMs: { $avg: '$durationMs' },
        },
      },
      { $sort: { count: -1 } },
    ]);

    return sendSuccess(res, {
      message: 'Analytics fetched',
      data: {
        toolEvents: byTool.map((row) => ({
          toolId: row._id.toolId,
          status: row._id.status,
          count: row.count,
          avgDurationMs: Math.round(row.avgDurationMs || 0),
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function listUsers(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const [users, total] = await Promise.all([
      User.find()
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(),
    ]);

    return sendSuccess(res, {
      message: 'Users fetched',
      data: {
        users: users.map((u) => u.toSafeJSON()),
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateUserStatus(req, res, next) {
  try {
    const { accountStatus } = req.validatedBody;
    const target = await User.findById(req.params.id);
    if (!target) {
      return sendError(res, { statusCode: 404, message: 'User not found', code: 'NOT_FOUND' });
    }

    if (target.role === 'SUPER_ADMIN' && accountStatus !== 'ACTIVE') {
      const activeSuperAdmins = await User.countDocuments({
        role: 'SUPER_ADMIN',
        accountStatus: 'ACTIVE',
      });
      if (activeSuperAdmins <= 1) {
        return sendError(res, {
          statusCode: 400,
          message: 'Cannot suspend or delete the last active SUPER_ADMIN',
          code: 'LAST_SUPER_ADMIN',
        });
      }
    }

    target.accountStatus = accountStatus;
    await target.save();

    await recordAuditLog({
      actorId: req.user._id,
      action: 'USER_STATUS_UPDATED',
      resourceType: 'User',
      resourceId: target._id,
      safeMetadata: { accountStatus },
    });

    return sendSuccess(res, {
      message: 'User status updated',
      data: { user: target.toSafeJSON() },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateUserRole(req, res, next) {
  try {
    const { role } = req.validatedBody;
    const target = await User.findById(req.params.id);
    if (!target) {
      return sendError(res, { statusCode: 404, message: 'User not found', code: 'NOT_FOUND' });
    }

    if (target.role === 'SUPER_ADMIN' && role !== 'SUPER_ADMIN') {
      const activeSuperAdmins = await User.countDocuments({
        role: 'SUPER_ADMIN',
        accountStatus: 'ACTIVE',
      });
      if (activeSuperAdmins <= 1) {
        return sendError(res, {
          statusCode: 400,
          message: 'Cannot demote the last active SUPER_ADMIN',
          code: 'LAST_SUPER_ADMIN',
        });
      }
    }

    target.role = role;
    await target.save();

    await recordAuditLog({
      actorId: req.user._id,
      action: 'USER_ROLE_UPDATED',
      resourceType: 'User',
      resourceId: target._id,
      safeMetadata: { role },
    });

    return sendSuccess(res, {
      message: 'User role updated',
      data: { user: target.toSafeJSON() },
    });
  } catch (err) {
    return next(err);
  }
}

export async function listAdminTools(_req, res, next) {
  try {
    const setting = isDatabaseReady()
      ? await SiteSetting.findOne({ key: 'toolStatusOverrides' })
      : null;
    const overrides =
      setting?.value && typeof setting.value === 'object' ? setting.value : {};

    const tools = TOOL_REGISTRY.map((t) => ({
      ...t,
      status: overrides[t.id] || t.status,
    }));

    return sendSuccess(res, {
      message: 'Registry tools fetched',
      data: { tools },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateAdminToolStatus(req, res, next) {
  try {
    const tool = TOOL_REGISTRY.find((t) => t.id === req.params.id);
    if (!tool) {
      return sendError(res, { statusCode: 404, message: 'Tool not found', code: 'NOT_FOUND' });
    }

    const { status } = req.validatedBody;
    if (tool.category === 'ai' && status === 'active' && !env.isGeminiConfigured) {
      return sendError(res, {
        statusCode: 400,
        message: 'Cannot activate AI tools until GEMINI_API_KEY is configured on the server.',
        code: 'AI_NOT_CONFIGURED',
      });
    }

    const setting = await SiteSetting.findOne({ key: 'toolStatusOverrides' });
    const nextOverrides = {
      ...(setting?.value && typeof setting.value === 'object' ? setting.value : {}),
      [tool.id]: status,
    };

    await SiteSetting.findOneAndUpdate(
      { key: 'toolStatusOverrides' },
      { $set: { key: 'toolStatusOverrides', value: nextOverrides, updatedBy: req.user._id } },
      { upsert: true, new: true }
    );

    await recordAuditLog({
      actorId: req.user._id,
      action: 'TOOL_STATUS_UPDATED',
      resourceType: 'Tool',
      resourceId: tool.id,
      safeMetadata: { status },
    });

    return sendSuccess(res, {
      message: 'Tool status updated',
      data: { tool: { ...tool, status } },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminAiUsage(_req, res, next) {
  try {
    const { periodStart, periodEnd } = getUtcDayBounds();
    const rows = await UsageQuota.find({ periodStart }).lean();

    const totalDailyRequests = rows
      .filter((r) => r.toolId === 'ai_daily_total')
      .reduce((acc, r) => acc + (r.usageCount || 0), 0);

    const byToolMap = {};
    let totalDailyTokens = 0;
    for (const row of rows) {
      if (row.toolId !== 'ai_daily_total') {
        totalDailyTokens += row.tokenUsage || 0;
        byToolMap[row.toolId] = (byToolMap[row.toolId] || 0) + (row.usageCount || 0);
      }
    }

    return sendSuccess(res, {
      message: 'Admin AI usage fetched',
      data: {
        configured: env.isGeminiConfigured,
        model: env.GEMINI_MODEL,
        periodStart,
        periodEnd,
        totalDailyRequests,
        totalDailyTokens,
        byTool: Object.entries(byToolMap).map(([toolId, count]) => ({ toolId, count })),
        planLimits: SUBSCRIPTION_PLANS.map((p) => ({
          plan: p.id,
          name: p.name,
          dailyAiLimit: p.dailyAiLimit,
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export function listAdminCategories(_req, res) {
  return sendSuccess(res, {
    message: 'Categories fetched',
    data: { categories: TOOL_CATEGORIES },
  });
}

export async function listFeedback(_req, res, next) {
  try {
    const items = await Feedback.find().sort({ createdAt: -1 }).limit(100);
    return sendSuccess(res, { message: 'Feedback fetched', data: { feedback: items } });
  } catch (err) {
    return next(err);
  }
}

export async function updateFeedbackStatus(req, res, next) {
  try {
    const updated = await Feedback.findByIdAndUpdate(
      req.params.id,
      { $set: { status: req.validatedBody.status } },
      { new: true }
    );
    if (!updated) {
      return sendError(res, { statusCode: 404, message: 'Feedback not found', code: 'NOT_FOUND' });
    }
    await recordAuditLog({
      actorId: req.user._id,
      action: 'FEEDBACK_STATUS_UPDATED',
      resourceType: 'Feedback',
      resourceId: updated._id,
      safeMetadata: { status: updated.status },
    });
    return sendSuccess(res, { message: 'Feedback updated', data: { feedback: updated } });
  } catch (err) {
    return next(err);
  }
}

export async function listContactMessages(_req, res, next) {
  try {
    const items = await ContactMessage.find().sort({ createdAt: -1 }).limit(100);
    return sendSuccess(res, { message: 'Contact messages fetched', data: { messages: items } });
  } catch (err) {
    return next(err);
  }
}

export async function updateContactStatus(req, res, next) {
  try {
    const updated = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { $set: { status: req.validatedBody.status } },
      { new: true }
    );
    if (!updated) {
      return sendError(res, { statusCode: 404, message: 'Message not found', code: 'NOT_FOUND' });
    }
    await recordAuditLog({
      actorId: req.user._id,
      action: 'CONTACT_STATUS_UPDATED',
      resourceType: 'ContactMessage',
      resourceId: updated._id,
      safeMetadata: { status: updated.status },
    });
    return sendSuccess(res, { message: 'Contact message updated', data: { message: updated } });
  } catch (err) {
    return next(err);
  }
}

export async function listAdminBlogPosts(_req, res, next) {
  try {
    const posts = await BlogPost.find().sort({ createdAt: -1 }).limit(100);
    return sendSuccess(res, { message: 'Blog posts fetched', data: { posts } });
  } catch (err) {
    return next(err);
  }
}

export async function createBlogPost(req, res, next) {
  try {
    const body = req.validatedBody;
    const post = await BlogPost.create({
      ...body,
      authorId: req.user._id,
      publishedAt: body.status === 'PUBLISHED' ? new Date() : null,
    });

    await recordAuditLog({
      actorId: req.user._id,
      action: 'BLOG_POST_CREATED',
      resourceType: 'BlogPost',
      resourceId: post._id,
      safeMetadata: { slug: post.slug, status: post.status },
    });

    return sendSuccess(res, { statusCode: 201, message: 'Blog post created', data: { post } });
  } catch (err) {
    return next(err);
  }
}

export async function updateBlogPost(req, res, next) {
  try {
    const updates = { ...req.validatedBody };
    if (updates.status === 'PUBLISHED') {
      updates.publishedAt = new Date();
    }
    const post = await BlogPost.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true }
    );
    if (!post) {
      return sendError(res, { statusCode: 404, message: 'Post not found', code: 'NOT_FOUND' });
    }

    await recordAuditLog({
      actorId: req.user._id,
      action: 'BLOG_POST_UPDATED',
      resourceType: 'BlogPost',
      resourceId: post._id,
      safeMetadata: { slug: post.slug, status: post.status },
    });

    return sendSuccess(res, { message: 'Blog post updated', data: { post } });
  } catch (err) {
    return next(err);
  }
}

export async function deleteBlogPost(req, res, next) {
  try {
    const deleted = await BlogPost.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return sendError(res, { statusCode: 404, message: 'Post not found', code: 'NOT_FOUND' });
    }

    await recordAuditLog({
      actorId: req.user._id,
      action: 'BLOG_POST_DELETED',
      resourceType: 'BlogPost',
      resourceId: req.params.id,
    });

    return sendSuccess(res, { message: 'Blog post deleted' });
  } catch (err) {
    return next(err);
  }
}

export async function getSettings(_req, res, next) {
  try {
    const settings = await loadResolvedSiteSettings();
    return sendSuccess(res, { message: 'Settings fetched', data: { settings } });
  } catch (err) {
    return next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const payload = { ...req.validatedBody };
    const nowIso = new Date().toISOString();

    if (payload.announcement) {
      const normalized = normalizeAnnouncement({
        ...payload.announcement,
        updatedAt: nowIso,
      });
      payload.announcement = normalized;
      payload.announcementBanner = normalized.enabled ? normalized.message : '';
    } else if (payload.announcementBanner !== undefined) {
      const normalized = normalizeAnnouncement({ updatedAt: nowIso }, payload.announcementBanner);
      normalized.updatedAt = nowIso;
      payload.announcement = normalized;
      payload.announcementBanner = normalized.enabled ? normalized.message : '';
    }

    const entries = Object.entries(payload);
    for (const [key, value] of entries) {
      await SiteSetting.findOneAndUpdate(
        { key },
        { $set: { key, value, updatedBy: req.user._id } },
        { upsert: true, new: true }
      );
    }

    await recordAuditLog({
      actorId: req.user._id,
      action: 'SITE_SETTINGS_UPDATED',
      resourceType: 'SiteSetting',
      resourceId: 'global',
      safeMetadata: { keys: entries.map(([k]) => k) },
    });

    const settings = await loadResolvedSiteSettings();
    return sendSuccess(res, { message: 'Settings updated', data: { settings } });
  } catch (err) {
    return next(err);
  }
}

export async function listAuditLogs(_req, res, next) {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    return sendSuccess(res, { message: 'Audit logs fetched', data: { logs } });
  } catch (err) {
    return next(err);
  }
}

export async function getSystemHealth(_req, res, next) {
  try {
    const { subsystems, details } = await collectIntegrationDiagnostics();
    return sendSuccess(res, {
      message: 'System health fetched',
      data: {
        database: isDatabaseReady() ? 'connected' : 'disconnected',
        smtp: details.smtp,
        aiConfigured: env.isGeminiConfigured,
        paymentsConfigured: env.isRazorpayConfigured,
        oauthConfigured: env.isGoogleOAuthConfigured,
        subsystems,
        workerEngines: details.workerEngines,
        razorpayMode: details.razorpayMode,
        uptimeSeconds: details.uptimeSeconds,
        nodeVersion: details.nodeVersion,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function listAdminPayments(_req, res, next) {
  try {
    const payments = await Payment.find().sort({ createdAt: -1 }).limit(100);
    return sendSuccess(res, { message: 'Payments fetched', data: { payments } });
  } catch (err) {
    return next(err);
  }
}

export async function listAdminSubscriptions(_req, res, next) {
  try {
    const subscriptions = await Subscription.find().sort({ updatedAt: -1 }).limit(100);
    return sendSuccess(res, { message: 'Subscriptions fetched', data: { subscriptions } });
  } catch (err) {
    return next(err);
  }
}

export async function listAdvertisements(_req, res, next) {
  try {
    const ads = await Advertisement.find().sort({ placementKey: 1 });
    return sendSuccess(res, { message: 'Advertisements fetched', data: { advertisements: ads } });
  } catch (err) {
    return next(err);
  }
}

export async function updateAdvertisement(req, res, next) {
  try {
    const ad = await Advertisement.findByIdAndUpdate(
      req.params.id,
      { $set: req.validatedBody },
      { new: true }
    );
    if (!ad) {
      return sendError(res, { statusCode: 404, message: 'Placement not found', code: 'NOT_FOUND' });
    }
    await recordAuditLog({
      actorId: req.user._id,
      action: 'ADVERTISEMENT_UPDATED',
      resourceType: 'Advertisement',
      resourceId: ad._id,
      safeMetadata: { placementKey: ad.placementKey, isActive: ad.isActive },
    });
    return sendSuccess(res, { message: 'Advertisement updated', data: { advertisement: ad } });
  } catch (err) {
    return next(err);
  }
}
