import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const BCRYPT_ROUNDS = env.NODE_ENV === 'test' ? 4 : 12;

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, BCRYPT_ROUNDS);
}

export async function verifyPassword(plainPassword, hash) {
  if (!hash) return false;
  return bcrypt.compare(plainPassword, hash);
}

export function generateOpaqueToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

export function hashOpaqueToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

export function signAccessToken(user, { mfaVerified = false } = {}) {
  return jwt.sign(
    {
      sub: user._id ? user._id.toString() : user.id,
      role: user.role,
      plan: user.plan,
      mfaVerified,
    },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.ACCESS_TOKEN_TTL }
  );
}

export function signMfaChallengeToken(user) {
  return jwt.sign(
    {
      sub: user._id ? user._id.toString() : user.id,
      purpose: 'MFA_CHALLENGE',
    },
    env.JWT_ACCESS_SECRET,
    { expiresIn: '5m' }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET);
}

export const REFRESH_COOKIE_NAME = 'alp_refresh_token';
export const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function getRefreshCookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production' || env.isCrossSiteHttps,
    sameSite: env.isCrossSiteHttps ? 'none' : 'lax',
    path: '/api/v1/auth',
  };
}

export function generatePkcePair() {
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');
  return { codeVerifier, codeChallenge };
}
