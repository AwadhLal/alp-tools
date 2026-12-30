import { env } from '../config/env.js';
import { isDatabaseReady } from '../config/db.js';
import { BlogPost } from '../models/BlogPost.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { Feedback } from '../models/Feedback.js';
import { SiteSetting } from '../models/SiteSetting.js';
import { collectIntegrationDiagnostics } from '../services/integrationHealth.service.js';
import { Advertisement } from '../models/Advertisement.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export async function listPublishedBlogPosts(_req, res, next) {
  try {
    if (!isDatabaseReady()) {
      return sendSuccess(res, { message: 'Blog posts fetched', data: { posts: [] } });
    }
    const posts = await BlogPost.find({ status: 'PUBLISHED' })
      .sort({ publishedAt: -1 })
      .select('title slug excerpt tags publishedAt createdAt');

    return sendSuccess(res, { message: 'Blog posts fetched', data: { posts } });
  } catch (err) {
    return next(err);
  }
}

export async function getPublishedBlogPostBySlug(req, res, next) {
  try {
    if (!isDatabaseReady()) {
      return sendError(res, { statusCode: 404, message: 'Post not found', code: 'NOT_FOUND' });
    }
    const post = await BlogPost.findOne({ slug: req.params.slug, status: 'PUBLISHED' });
    if (!post) {
      return sendError(res, { statusCode: 404, message: 'Post not found', code: 'NOT_FOUND' });
    }
    return sendSuccess(res, { message: 'Blog post fetched', data: { post } });
  } catch (err) {
    return next(err);
  }
}

export async function submitContactMessage(req, res, next) {
  try {
    const doc = await ContactMessage.create(req.validatedBody);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Your message has been received.',
      data: { id: doc._id.toString() },
    });
  } catch (err) {
    return next(err);
  }
}

export async function submitFeedback(req, res, next) {
  try {
    const doc = await Feedback.create({
      ...req.validatedBody,
      userId: req.user?._id || null,
    });
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Thank you for your feedback.',
      data: { id: doc._id.toString() },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPublicSiteSettings(_req, res, next) {
  try {
    const settings = { maintenanceMode: false, announcementBanner: '' };
    if (isDatabaseReady()) {
      const rows = await SiteSetting.find();
      for (const row of rows) {
        settings[row.key] = row.value;
      }
    }
    return sendSuccess(res, { message: 'Public settings fetched', data: { settings } });
  } catch (err) {
    return next(err);
  }
}

export async function getActiveAdPlacements(_req, res, next) {
  try {
    if (!isDatabaseReady()) {
      return sendSuccess(res, { message: 'Ad placements fetched', data: { placements: [] } });
    }
    const placements = await Advertisement.find({
      isActive: true,
      slotId: { $ne: '' },
    }).select('placementKey provider slotId -_id');
    return sendSuccess(res, { message: 'Ad placements fetched', data: { placements } });
  } catch (err) {
    return next(err);
  }
}

export async function getPublicIntegrationsStatus(_req, res, next) {
  try {
    const { subsystems } = await collectIntegrationDiagnostics();
    return sendSuccess(res, {
      message: 'Integration availability fetched',
      data: {
        integrations: {
          database: subsystems.database === 'healthy' ? 'operational' : 'unavailable',
          ai: env.isGeminiConfigured ? 'configured' : 'disabled',
          payments: env.isRazorpayConfigured ? 'configured' : 'disabled',
          oauth: env.isGoogleOAuthConfigured ? 'configured' : 'disabled',
          email: env.isEmailConfigured ? 'configured' : 'disabled',
          documentWorker: subsystems.documentWorker === 'healthy' ? 'operational' : 'disabled',
        },
        subsystems,
      },
    });
  } catch (err) {
    return next(err);
  }
}
