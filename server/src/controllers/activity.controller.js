import { getActiveTools } from '@alp-tools/shared';
import { Favorite } from '../models/Favorite.js';
import { ToolUsage } from '../models/ToolUsage.js';
import { Notification } from '../models/Notification.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export async function listFavorites(req, res, next) {
  try {
    const favorites = await Favorite.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return sendSuccess(res, {
      message: 'Favorites fetched',
      data: {
        favorites: favorites.map((f) => ({
          id: f._id.toString(),
          toolId: f.toolId,
          createdAt: f.createdAt,
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function addFavorite(req, res, next) {
  try {
    const { toolId } = req.params;
    const exists = getActiveTools().some((t) => t.id === toolId);
    if (!exists) {
      return sendError(res, {
        statusCode: 404,
        message: 'Tool not found or unavailable',
        code: 'TOOL_NOT_FOUND',
      });
    }

    const fav = await Favorite.findOneAndUpdate(
      { userId: req.user._id, toolId },
      { $setOnInsert: { userId: req.user._id, toolId } },
      { upsert: true, new: true }
    );

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Added to favorites',
      data: { id: fav._id.toString(), toolId: fav.toolId },
    });
  } catch (err) {
    return next(err);
  }
}

export async function removeFavorite(req, res, next) {
  try {
    const { toolId } = req.params;
    await Favorite.deleteOne({ userId: req.user._id, toolId });
    return sendSuccess(res, { message: 'Removed from favorites' });
  } catch (err) {
    return next(err);
  }
}

export async function listHistory(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const items = await ToolUsage.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('_id toolId processingMode status durationMs createdAt');

    return sendSuccess(res, {
      message: 'History fetched',
      data: {
        history: items.map((item) => ({
          id: item._id.toString(),
          toolId: item.toolId,
          processingMode: item.processingMode,
          status: item.status,
          durationMs: item.durationMs,
          createdAt: item.createdAt,
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function clearHistory(req, res, next) {
  try {
    await ToolUsage.deleteMany({ userId: req.user._id });
    return sendSuccess(res, { message: 'Tool history cleared' });
  } catch (err) {
    return next(err);
  }
}

export async function deleteHistoryItem(req, res, next) {
  try {
    const deleted = await ToolUsage.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return sendError(res, {
        statusCode: 404,
        message: 'History entry not found',
        code: 'NOT_FOUND',
      });
    }
    return sendSuccess(res, { message: 'History entry deleted' });
  } catch (err) {
    return next(err);
  }
}

export async function recordToolUsage(req, res, next) {
  try {
    const { slug } = req.params;
    const tool = getActiveTools().find((t) => t.slug === slug);
    if (!tool) {
      return sendError(res, {
        statusCode: 404,
        message: 'Tool not found',
        code: 'TOOL_NOT_FOUND',
      });
    }

    const { eventId, status, durationMs, anonymousSessionId } = req.validatedBody;
    await ToolUsage.findOneAndUpdate(
      { eventId },
      {
        $setOnInsert: {
          userId: req.user?._id || null,
          anonymousSessionId: req.user ? null : anonymousSessionId || null,
          toolId: tool.id,
          eventId,
          processingMode: tool.processingMode,
          status,
          durationMs,
        },
      },
      { upsert: true }
    );

    return sendSuccess(res, { statusCode: 201, message: 'Usage recorded' });
  } catch (err) {
    return next(err);
  }
}

export async function listNotifications(req, res, next) {
  try {
    const items = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    return sendSuccess(res, {
      message: 'Notifications fetched',
      data: {
        notifications: items.map((n) => ({
          id: n._id.toString(),
          type: n.type,
          title: n.title,
          message: n.message,
          readAt: n.readAt,
          createdAt: n.createdAt,
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
}
