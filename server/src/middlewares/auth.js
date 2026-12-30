import { isDatabaseReady } from '../config/db.js';
import { User } from '../models/User.js';
import { verifyAccessToken } from '../services/token.service.js';
import { sendError } from '../utils/apiResponse.js';

export function requireDb(req, res, next) {
  if (!isDatabaseReady()) {
    return sendError(res, {
      statusCode: 503,
      message: 'Database is not connected',
      code: 'DATABASE_UNAVAILABLE',
    });
  }
  return next();
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return sendError(res, {
        statusCode: 401,
        message: 'Authentication required',
        code: 'UNAUTHORIZED',
      });
    }

    const token = authHeader.slice(7).trim();
    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);

    if (!user || user.accountStatus !== 'ACTIVE') {
      return sendError(res, {
        statusCode: 401,
        message: 'Account is inactive or not found',
        code: 'UNAUTHORIZED',
      });
    }

    req.user = user;
    req.auth = payload;
    return next();
  } catch {
    return sendError(res, {
      statusCode: 401,
      message: 'Invalid or expired access token',
      code: 'INVALID_TOKEN',
    });
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ') && isDatabaseReady()) {
      const token = authHeader.slice(7).trim();
      const payload = verifyAccessToken(token);
      const user = await User.findById(payload.sub);
      if (user && user.accountStatus === 'ACTIVE') {
        req.user = user;
      }
    }
  } catch {
    // Ignore invalid optional token
  }
  return next();
}

export function requireCsrfHeader(req, res, next) {
  const xRequestedWith = req.headers['x-requested-with'];
  if (xRequestedWith !== 'XMLHttpRequest') {
    return sendError(res, {
      statusCode: 403,
      message: 'Missing required CSRF protection header',
      code: 'CSRF_ERROR',
    });
  }
  return next();
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return sendError(res, {
        statusCode: 403,
        message: 'Insufficient permissions',
        code: 'FORBIDDEN',
      });
    }
    return next();
  };
}

export function requireAdminMfa(req, res, next) {
  if (!req.user?.mfaEnabled) {
    return sendError(res, {
      statusCode: 403,
      message: 'Administrators must enroll in TOTP MFA before accessing admin endpoints.',
      code: 'MFA_ENROLLMENT_REQUIRED',
    });
  }
  if (!req.auth?.mfaVerified) {
    return sendError(res, {
      statusCode: 403,
      message: 'MFA verification is required for this session.',
      code: 'MFA_VERIFICATION_REQUIRED',
    });
  }
  return next();
}

export function requirePlan(...allowedPlans) {
  return (req, res, next) => {
    if (!req.user || !allowedPlans.includes(req.user.plan)) {
      return sendError(res, {
        statusCode: 403,
        message: `This feature requires one of the following plans: ${allowedPlans.join(', ')}`,
        code: 'PLAN_UPGRADE_REQUIRED',
      });
    }
    return next();
  };
}
