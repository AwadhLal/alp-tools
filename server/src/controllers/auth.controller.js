import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Session } from '../models/Session.js';
import { VerificationToken } from '../models/VerificationToken.js';
import { sendTransactionalEmail } from '../services/email.service.js';
import {
  generateOpaqueToken,
  generatePkcePair,
  hashOpaqueToken,
  hashPassword,
  signAccessToken,
  signMfaChallengeToken,
  verifyPassword,
} from '../services/token.service.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

const REFRESH_COOKIE_NAME = 'alp_refresh_token';
const OAUTH_COOKIE_NAME = 'alp_oauth_state';
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function getRefreshCookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production' || env.isCrossSiteHttps,
    sameSite: env.isCrossSiteHttps ? 'none' : 'lax',
    path: '/api/v1/auth',
  };
}

function setRefreshCookie(res, rawToken) {
  res.cookie(REFRESH_COOKIE_NAME, rawToken, {
    ...getRefreshCookieOptions(),
    maxAge: REFRESH_TTL_MS,
  });
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME, getRefreshCookieOptions());
}

async function createSessionForUser(user, req, res, existingFamilyId = null) {
  const rawRefresh = generateOpaqueToken(48);
  const refreshTokenHash = hashOpaqueToken(rawRefresh);
  const tokenFamilyId = existingFamilyId || crypto.randomUUID();
  const deviceLabel = String(req.headers['user-agent'] || 'Web Browser').slice(0, 160);

  await Session.create({
    userId: user._id,
    refreshTokenHash,
    tokenFamilyId,
    deviceLabel,
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
  });

  setRefreshCookie(res, rawRefresh);
  return signAccessToken(user, { mfaVerified: Boolean(user.mfaEnabled) });
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.validatedBody;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return sendError(res, {
        statusCode: 409,
        message: 'An account with this email already exists',
        code: 'EMAIL_EXISTS',
      });
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({
      name,
      email: normalizedEmail,
      passwordHash,
      termsAcceptedAt: new Date(),
      termsVersion: '1.0',
    });

    const rawVerifyToken = generateOpaqueToken(32);
    await VerificationToken.create({
      userId: user._id,
      tokenHash: hashOpaqueToken(rawVerifyToken),
      purpose: 'EMAIL_VERIFICATION',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const verifyUrl = `${env.APP_URL}/verify-email?token=${rawVerifyToken}`;
    await sendTransactionalEmail({
      to: user.email,
      subject: 'Verify your ALP Tools email',
      text: `Welcome to ALP Tools! Verify your email: ${verifyUrl}`,
      html: `<p>Welcome to ALP Tools!</p><p><a href="${verifyUrl}">Verify your email</a></p>`,
    });

    const accessToken = await createSessionForUser(user, req, res);

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Registration successful. Please verify your email.',
      data: {
        accessToken,
        user: user.toSafeJSON(),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.validatedBody;
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');

    if (!user || !user.passwordHash) {
      return sendError(res, {
        statusCode: 401,
        message: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS',
      });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return sendError(res, {
        statusCode: 401,
        message: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS',
      });
    }

    if (user.accountStatus !== 'ACTIVE') {
      return sendError(res, {
        statusCode: 403,
        message: 'Account is suspended or deleted',
        code: 'ACCOUNT_INACTIVE',
      });
    }

    if (user.mfaEnabled) {
      const mfaChallengeToken = signMfaChallengeToken(user);
      return sendSuccess(res, {
        message: 'MFA verification required',
        data: {
          mfaRequired: true,
          mfaChallengeToken,
        },
      });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const accessToken = await createSessionForUser(user, req, res);

    return sendSuccess(res, {
      message: 'Login successful',
      data: {
        accessToken,
        user: user.toSafeJSON(),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const rawToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!rawToken) {
      return sendError(res, {
        statusCode: 401,
        message: 'Refresh token missing',
        code: 'UNAUTHORIZED',
      });
    }

    const tokenHash = hashOpaqueToken(rawToken);
    const session = await Session.findOne({ refreshTokenHash: tokenHash });

    if (!session) {
      clearRefreshCookie(res);
      return sendError(res, {
        statusCode: 401,
        message: 'Invalid refresh session',
        code: 'INVALID_SESSION',
      });
    }

    // Reuse detection: if an already-revoked token is replayed, revoke entire token family
    if (session.revokedAt) {
      await Session.updateMany(
        { tokenFamilyId: session.tokenFamilyId, revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
      clearRefreshCookie(res);
      return sendError(res, {
        statusCode: 401,
        message: 'Session compromised; please log in again',
        code: 'TOKEN_REUSE_DETECTED',
      });
    }

    if (session.expiresAt < new Date()) {
      clearRefreshCookie(res);
      return sendError(res, {
        statusCode: 401,
        message: 'Refresh session expired',
        code: 'SESSION_EXPIRED',
      });
    }

    const user = await User.findById(session.userId);
    if (!user || user.accountStatus !== 'ACTIVE') {
      clearRefreshCookie(res);
      return sendError(res, {
        statusCode: 401,
        message: 'Account unavailable',
        code: 'UNAUTHORIZED',
      });
    }

    session.revokedAt = new Date();
    session.lastUsedAt = new Date();
    await session.save();

    const accessToken = await createSessionForUser(user, req, res, session.tokenFamilyId);

    return sendSuccess(res, {
      message: 'Token refreshed',
      data: {
        accessToken,
        user: user.toSafeJSON(),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function logout(req, res, next) {
  try {
    const rawToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (rawToken) {
      await Session.updateOne(
        { refreshTokenHash: hashOpaqueToken(rawToken), revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
    }
    clearRefreshCookie(res);
    return sendSuccess(res, { message: 'Logged out successfully' });
  } catch (err) {
    return next(err);
  }
}

export async function logoutAll(req, res, next) {
  try {
    await Session.updateMany(
      { userId: req.user._id, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
    clearRefreshCookie(res);
    return sendSuccess(res, { message: 'Logged out from all devices' });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res) {
  return sendSuccess(res, {
    message: 'Current user fetched',
    data: { user: req.user.toSafeJSON() },
  });
}

export async function verifyEmail(req, res, next) {
  try {
    const { token } = req.validatedBody;
    const record = await VerificationToken.findOneAndUpdate(
      {
        tokenHash: hashOpaqueToken(token),
        purpose: 'EMAIL_VERIFICATION',
        usedAt: null,
        expiresAt: { $gt: new Date() },
      },
      { $set: { usedAt: new Date() } },
      { new: true }
    );

    if (!record) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid or expired verification token',
        code: 'INVALID_VERIFICATION_TOKEN',
      });
    }

    await User.updateOne({ _id: record.userId }, { $set: { emailVerified: true } });

    return sendSuccess(res, { message: 'Email verified successfully' });
  } catch (err) {
    return next(err);
  }
}

export async function resendVerification(req, res, next) {
  try {
    const { email } = req.validatedBody;
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (user && !user.emailVerified && user.accountStatus === 'ACTIVE') {
      const rawToken = generateOpaqueToken(32);
      await VerificationToken.create({
        userId: user._id,
        tokenHash: hashOpaqueToken(rawToken),
        purpose: 'EMAIL_VERIFICATION',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      });

      const verifyUrl = `${env.APP_URL}/verify-email?token=${rawToken}`;
      await sendTransactionalEmail({
        to: user.email,
        subject: 'Verify your ALP Tools email',
        text: `Verify your email: ${verifyUrl}`,
        html: `<p><a href="${verifyUrl}">Verify your email</a></p>`,
      });
    }

    return sendSuccess(res, {
      message: 'If an unverified account exists for that email, a verification link was sent.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.validatedBody;
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (user && user.accountStatus === 'ACTIVE') {
      const rawToken = generateOpaqueToken(32);
      await VerificationToken.create({
        userId: user._id,
        tokenHash: hashOpaqueToken(rawToken),
        purpose: 'PASSWORD_RESET',
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      });

      const resetUrl = `${env.APP_URL}/reset-password?token=${rawToken}`;
      await sendTransactionalEmail({
        to: user.email,
        subject: 'Reset your ALP Tools password',
        text: `Reset your password (expires in 1 hour): ${resetUrl}`,
        html: `<p><a href="${resetUrl}">Reset your password</a> (expires in 1 hour)</p>`,
      });
    }

    return sendSuccess(res, {
      message: 'If an account exists for that email, a password reset link has been sent.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.validatedBody;
    const record = await VerificationToken.findOneAndUpdate(
      {
        tokenHash: hashOpaqueToken(token),
        purpose: 'PASSWORD_RESET',
        usedAt: null,
        expiresAt: { $gt: new Date() },
      },
      { $set: { usedAt: new Date() } },
      { new: true }
    );

    if (!record) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid or expired password reset token',
        code: 'INVALID_RESET_TOKEN',
      });
    }

    const passwordHash = await hashPassword(newPassword);
    await User.updateOne({ _id: record.userId }, { $set: { passwordHash } });
    await Session.updateMany(
      { userId: record.userId, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
    clearRefreshCookie(res);

    return sendSuccess(res, { message: 'Password reset successful. Please log in.' });
  } catch (err) {
    return next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.validatedBody;
    const user = await User.findById(req.user._id).select('+passwordHash');

    if (user.passwordHash) {
      const ok = await verifyPassword(currentPassword, user.passwordHash);
      if (!ok) {
        return sendError(res, {
          statusCode: 400,
          message: 'Current password is incorrect',
          code: 'INVALID_PASSWORD',
        });
      }
    }

    user.passwordHash = await hashPassword(newPassword);
    await user.save();

    await Session.updateMany(
      { userId: user._id, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
    const accessToken = await createSessionForUser(user, req, res);

    return sendSuccess(res, {
      message: 'Password updated and other sessions revoked',
      data: { accessToken },
    });
  } catch (err) {
    return next(err);
  }
}

export async function listSessions(req, res, next) {
  try {
    const sessions = await Session.find({
      userId: req.user._id,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    })
      .sort({ lastUsedAt: -1 })
      .select('_id deviceLabel lastUsedAt expiresAt createdAt');

    return sendSuccess(res, {
      message: 'Active sessions fetched',
      data: {
        sessions: sessions.map((s) => ({
          id: s._id.toString(),
          deviceLabel: s.deviceLabel,
          lastUsedAt: s.lastUsedAt,
          expiresAt: s.expiresAt,
          createdAt: s.createdAt,
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function revokeSession(req, res, next) {
  try {
    const session = await Session.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id, revokedAt: null },
      { $set: { revokedAt: new Date() } },
      { new: true }
    );

    if (!session) {
      return sendError(res, {
        statusCode: 404,
        message: 'Session not found',
        code: 'SESSION_NOT_FOUND',
      });
    }

    return sendSuccess(res, { message: 'Session revoked' });
  } catch (err) {
    return next(err);
  }
}

export function googleAuthStart(_req, res) {
  if (!env.isGoogleOAuthConfigured) {
    return sendError(res, {
      statusCode: 503,
      message: 'Google OAuth is not configured on this server',
      code: 'OAUTH_NOT_CONFIGURED',
    });
  }

  const state = generateOpaqueToken(16);
  const { codeVerifier, codeChallenge } = generatePkcePair();

  res.cookie(
    OAUTH_COOKIE_NAME,
    JSON.stringify({ state, codeVerifier }),
    {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/v1/auth/google',
      maxAge: 10 * 60 * 1000,
    }
  );

  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: env.GOOGLE_CALLBACK_URL,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });

  return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}

export async function googleAuthCallback(req, res) {
  if (!env.isGoogleOAuthConfigured) {
    return sendError(res, {
      statusCode: 503,
      message: 'Google OAuth is not configured on this server',
      code: 'OAUTH_NOT_CONFIGURED',
    });
  }

  try {
    const { code, state } = req.query;
    const rawCookie = req.cookies?.[OAUTH_COOKIE_NAME];
    res.clearCookie(OAUTH_COOKIE_NAME, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/v1/auth/google',
    });

    if (!code || !state || !rawCookie) {
      return res.redirect(`${env.APP_URL}/login?error=oauth_invalid_state`);
    }

    const stored = JSON.parse(rawCookie);
    if (stored.state !== state) {
      return res.redirect(`${env.APP_URL}/login?error=oauth_state_mismatch`);
    }

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: env.GOOGLE_CALLBACK_URL,
        grant_type: 'authorization_code',
        code_verifier: stored.codeVerifier,
      }),
    });

    if (!tokenRes.ok) {
      return res.redirect(`${env.APP_URL}/login?error=oauth_token_exchange_failed`);
    }

    const tokenJson = await tokenRes.json();
    const userInfoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });

    if (!userInfoRes.ok) {
      return res.redirect(`${env.APP_URL}/login?error=oauth_profile_failed`);
    }

    const profile = await userInfoRes.json();
    const email = String(profile.email || '').toLowerCase().trim();
    if (!email || !profile.email_verified) {
      return res.redirect(`${env.APP_URL}/login?error=oauth_unverified_email`);
    }

    let user = await User.findOne({ $or: [{ googleId: profile.sub }, { email }] });
    if (!user) {
      user = await User.create({
        name: profile.name || email.split('@')[0],
        email,
        googleId: profile.sub,
        avatarUrl: profile.picture || null,
        emailVerified: true,
        termsAcceptedAt: new Date(),
        termsVersion: '1.0',
      });
    } else {
      if (!user.googleId) user.googleId = profile.sub;
      if (!user.emailVerified) user.emailVerified = true;
      if (!user.avatarUrl && profile.picture) user.avatarUrl = profile.picture;
      user.lastLoginAt = new Date();
      await user.save();
    }

    if (user.accountStatus !== 'ACTIVE') {
      return res.redirect(`${env.APP_URL}/login?error=account_inactive`);
    }

    if (user.mfaEnabled) {
      const mfaChallengeToken = signMfaChallengeToken(user);
      return res.redirect(
        `${env.APP_URL}/login?mfaChallenge=${encodeURIComponent(mfaChallengeToken)}`
      );
    }

    await createSessionForUser(user, req, res);
    return res.redirect(`${env.APP_URL}/auth/callback`);
  } catch {
    return res.redirect(`${env.APP_URL}/login?error=oauth_failed`);
  }
}
