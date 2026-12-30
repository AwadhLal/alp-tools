import { Router } from 'express';
import { z } from 'zod';
import {
  TOOL_CATEGORIES,
  getActiveTools,
  getFeaturedTools,
  getPopularTools,
  searchTools,
} from '@alp-tools/shared';
import { validateQuery } from '../middlewares/validate.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

const router = Router();

const listToolsQuerySchema = z.object({
  category: z.string().trim().optional().default(''),
  q: z.string().trim().max(100).optional().default(''),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(24),
});

router.get('/categories', (_req, res) => {
  const activeCategories = TOOL_CATEGORIES.filter((c) => c.isActive).sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
  return sendSuccess(res, {
    message: 'Categories fetched',
    data: { categories: activeCategories },
  });
});

router.get('/tools', validateQuery(listToolsQuerySchema), (req, res) => {
  const { category, q, page, limit } = req.validatedQuery;
  const matched = searchTools(q, category);
  const total = matched.length;
  const start = (page - 1) * limit;
  const items = matched.slice(start, start + limit);

  return sendSuccess(res, {
    message: 'Tools fetched',
    data: {
      tools: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    },
  });
});

router.get('/tools/featured', (_req, res) => {
  return sendSuccess(res, {
    message: 'Featured tools fetched',
    data: { tools: getFeaturedTools() },
  });
});

router.get('/tools/popular', (_req, res) => {
  return sendSuccess(res, {
    message: 'Popular tools fetched',
    data: { tools: getPopularTools() },
  });
});

router.get('/tools/search', validateQuery(listToolsQuerySchema), (req, res) => {
  const { category, q, page, limit } = req.validatedQuery;
  const matched = searchTools(q, category);
  const total = matched.length;
  const start = (page - 1) * limit;
  const items = matched.slice(start, start + limit);

  return sendSuccess(res, {
    message: 'Search completed',
    data: {
      tools: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    },
  });
});

router.get('/tools/:slug', (req, res) => {
  const tool = getActiveTools().find((item) => item.slug === req.params.slug);
  if (!tool) {
    return sendError(res, {
      statusCode: 404,
      message: 'Tool not found or currently unavailable',
      code: 'TOOL_NOT_FOUND',
    });
  }

  return sendSuccess(res, {
    message: 'Tool fetched',
    data: { tool },
  });
});

export default router;
