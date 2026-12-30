import { User } from '../models/User.js';
import { Session } from '../models/Session.js';
import { Favorite } from '../models/Favorite.js';
import { ToolUsage } from '../models/ToolUsage.js';
import { Notification } from '../models/Notification.js';
import { verifyPassword } from '../services/token.service.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

export async function getProfile(req, res) {
  return sendSuccess(res, {
    message: 'Profile fetched',
    data: { user: req.user.toSafeJSON() },
  });
}

export async function updateProfile(req, res, next) {
  try {
    const { name } = req.validatedBody;
    req.user.name = name;
    await req.user.save();

    return sendSuccess(res, {
      message: 'Profile updated',
      data: { user: req.user.toSafeJSON() },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updatePreferences(req, res, next) {
  try {
    const { theme, language, currency } = req.validatedBody;
    if (theme) req.user.preferences.theme = theme;
    if (language) req.user.preferences.language = language;
    if (currency) req.user.preferences.currency = currency;
    await req.user.save();

    return sendSuccess(res, {
      message: 'Preferences updated',
      data: { user: req.user.toSafeJSON() },
    });
  } catch (err) {
    return next(err);
  }
}

export async function exportAccountData(req, res, next) {
  try {
    const [favorites, usageHistory, notifications] = await Promise.all([
      Favorite.find({ userId: req.user._id }).select('toolId createdAt -_id'),
      ToolUsage.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .limit(500)
        .select('toolId processingMode status durationMs createdAt -_id'),
      Notification.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .select('type title message readAt createdAt -_id'),
    ]);

    return sendSuccess(res, {
      message: 'Account data exported',
      data: {
        exportedAt: new Date().toISOString(),
        user: req.user.toSafeJSON(),
        favorites,
        usageHistory,
        notifications,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteAccount(req, res, next) {
  try {
    const { password } = req.validatedBody;
    const user = await User.findById(req.user._id).select('+passwordHash');

    if (user.passwordHash) {
      if (!password) {
        return sendError(res, {
          statusCode: 400,
          message: 'Password is required to delete your account',
          code: 'PASSWORD_REQUIRED',
        });
      }
      const ok = await verifyPassword(password, user.passwordHash);
      if (!ok) {
        return sendError(res, {
          statusCode: 401,
          message: 'Incorrect password',
          code: 'INVALID_PASSWORD',
        });
      }
    }

    await Promise.all([
      Session.updateMany({ userId: user._id, revokedAt: null }, { $set: { revokedAt: new Date() } }),
      Favorite.deleteMany({ userId: user._id }),
      ToolUsage.deleteMany({ userId: user._id }),
      Notification.deleteMany({ userId: user._id }),
      User.deleteOne({ _id: user._id }),
    ]);

    res.clearCookie('alp_refresh_token', { path: '/api/v1/auth' });

    return sendSuccess(res, { message: 'Account and associated data deleted' });
  } catch (err) {
    return next(err);
  }
}
