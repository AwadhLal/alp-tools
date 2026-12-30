import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Session } from '../models/Session.js';
import { recordAuditLog } from '../services/audit.service.js';
import {
  buildOtpAuthUri,
  decryptMfaSecret,
  encryptMfaSecret,
  generateRecoveryCodes,
  generateTotpSecret,
  hashRecoveryCode,
  verifyTotpCode,
} from '../services/mfa.service.js';
import {
  generateOpaqueToken,
  hashOpaqueToken,
  signAccessToken,
  verifyAccessToken,
  verifyPassword,
} from '../services/token.service.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

const REFRESH_COOKIE_NAME = 'alp_refresh_token';
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export async function enrollMfa(req, res, next) {
  try {
    const secret = generateTotpSecret();
    const encrypted = encryptMfaSecret(secret);

    await User.updateOne(
      { _id: req.user._id },
      { $set: { mfaPendingSecretEncrypted: encrypted } }
    );

    const otpAuthUri = buildOtpAuthUri({ secret, email: req.user.email });

    return sendSuccess(res, {
      message: 'MFA enrollment initiated. Scan the URI or enter the secret in your authenticator app.',
      data: { secret, otpAuthUri },
    });
  } catch (err) {
    return next(err);
  }
}

export async function confirmMfaEnrollment(req, res, next) {
  try {
    const { code } = req.validatedBody;
    const user = await User.findById(req.user._id).select('+mfaPendingSecretEncrypted');

    if (!user?.mfaPendingSecretEncrypted) {
      return sendError(res, {
        statusCode: 400,
        message: 'No pending MFA enrollment found. Start enrollment first.',
        code: 'MFA_NOT_PENDING',
      });
    }

    const secret = decryptMfaSecret(user.mfaPendingSecretEncrypted);
    const check = verifyTotpCode({ secret, code, lastUsedStep: user.mfaLastUsedStep });
    if (!check.valid) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid or expired TOTP code',
        code: 'INVALID_MFA_CODE',
      });
    }

    const { plainCodes, hashes } = generateRecoveryCodes(8);

    user.mfaEnabled = true;
    user.mfaSecretEncrypted = user.mfaPendingSecretEncrypted;
    user.mfaPendingSecretEncrypted = null;
    user.mfaRecoveryCodeHashes = hashes;
    user.mfaLastUsedStep = check.step;
    await user.save();

    await recordAuditLog({
      actorId: user._id,
      action: 'MFA_ENROLLED',
      resourceType: 'User',
      resourceId: user._id,
      safeMetadata: { role: user.role },
    });

    const accessToken = signAccessToken(user, { mfaVerified: true });

    return sendSuccess(res, {
      message: 'MFA enabled. Save your one-time recovery codes securely.',
      data: {
        recoveryCodes: plainCodes,
        accessToken,
        user: user.toSafeJSON(),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function verifyMfaLoginChallenge(req, res, next) {
  try {
    const { mfaChallengeToken, code, recoveryCode } = req.validatedBody;
    let payload;
    try {
      payload = verifyAccessToken(mfaChallengeToken);
    } catch {
      return sendError(res, {
        statusCode: 401,
        message: 'MFA challenge expired or invalid',
        code: 'INVALID_MFA_CHALLENGE',
      });
    }

    if (payload.purpose !== 'MFA_CHALLENGE') {
      return sendError(res, {
        statusCode: 401,
        message: 'Invalid MFA challenge token',
        code: 'INVALID_MFA_CHALLENGE',
      });
    }

    const user = await User.findById(payload.sub).select(
      '+mfaSecretEncrypted +mfaRecoveryCodeHashes'
    );
    if (!user || user.accountStatus !== 'ACTIVE' || !user.mfaEnabled || !user.mfaSecretEncrypted) {
      return sendError(res, {
        statusCode: 401,
        message: 'Account unavailable or MFA not enabled',
        code: 'UNAUTHORIZED',
      });
    }

    let verified = false;
    let usedRecovery = false;

    if (recoveryCode) {
      const hashed = hashRecoveryCode(recoveryCode);
      const idx = (user.mfaRecoveryCodeHashes || []).indexOf(hashed);
      if (idx !== -1) {
        user.mfaRecoveryCodeHashes.splice(idx, 1);
        verified = true;
        usedRecovery = true;
      }
    } else if (code) {
      const secret = decryptMfaSecret(user.mfaSecretEncrypted);
      const check = verifyTotpCode({ secret, code, lastUsedStep: user.mfaLastUsedStep });
      if (check.valid) {
        user.mfaLastUsedStep = check.step;
        verified = true;
      }
    }

    if (!verified) {
      await recordAuditLog({
        actorId: user._id,
        action: 'MFA_LOGIN_FAILED',
        resourceType: 'User',
        resourceId: user._id,
      });
      return sendError(res, {
        statusCode: 401,
        message: 'Invalid MFA verification code',
        code: 'INVALID_MFA_CODE',
      });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const rawRefresh = generateOpaqueToken(48);
    await Session.create({
      userId: user._id,
      refreshTokenHash: hashOpaqueToken(rawRefresh),
      tokenFamilyId: crypto.randomUUID(),
      deviceLabel: String(req.headers['user-agent'] || 'Web Browser').slice(0, 160),
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    });

    res.cookie(REFRESH_COOKIE_NAME, rawRefresh, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/v1/auth',
      maxAge: REFRESH_TTL_MS,
    });

    await recordAuditLog({
      actorId: user._id,
      action: usedRecovery ? 'MFA_RECOVERY_CODE_USED' : 'MFA_LOGIN_VERIFIED',
      resourceType: 'User',
      resourceId: user._id,
    });

    const accessToken = signAccessToken(user, { mfaVerified: true });
    return sendSuccess(res, {
      message: 'MFA verification successful',
      data: {
        accessToken,
        user: user.toSafeJSON(),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function disableMfa(req, res, next) {
  try {
    if (req.user.role === 'ADMIN' || req.user.role === 'SUPER_ADMIN') {
      return sendError(res, {
        statusCode: 400,
        message: 'MFA is mandatory for administrator accounts and cannot be disabled.',
        code: 'MFA_MANDATORY_FOR_ADMIN',
      });
    }

    const { password } = req.validatedBody;
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (user.passwordHash) {
      const ok = await verifyPassword(password, user.passwordHash);
      if (!ok) {
        return sendError(res, {
          statusCode: 401,
          message: 'Incorrect password',
          code: 'INVALID_PASSWORD',
        });
      }
    }

    user.mfaEnabled = false;
    user.mfaSecretEncrypted = null;
    user.mfaPendingSecretEncrypted = null;
    user.mfaRecoveryCodeHashes = [];
    await user.save();

    return sendSuccess(res, { message: 'MFA disabled', data: { user: user.toSafeJSON() } });
  } catch (err) {
    return next(err);
  }
}
