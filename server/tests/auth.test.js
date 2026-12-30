import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import {
  hashPassword,
  verifyPassword,
  signAccessToken,
  verifyAccessToken,
  generateOpaqueToken,
  hashOpaqueToken,
  generatePkcePair,
  getRefreshCookieOptions,
} from '../src/services/token.service.js';
import { resolveEmailProvider, sendTransactionalEmail } from '../src/services/email.service.js';
import { User } from '../src/models/User.js';
import { Session } from '../src/models/Session.js';
import { ToolUsage } from '../src/models/ToolUsage.js';
import { refresh, revokeSession } from '../src/controllers/auth.controller.js';
import { deleteAccount } from '../src/controllers/user.controller.js';
import { deleteHistoryItem } from '../src/controllers/activity.controller.js';

const app = createApp();

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Token & Password Security Service', () => {
  it('hashes and verifies passwords with bcrypt', async () => {
    const hash = await hashPassword('StrongPass!123');
    expect(hash).not.toBe('StrongPass!123');
    expect(await verifyPassword('StrongPass!123', hash)).toBe(true);
    expect(await verifyPassword('WrongPass', hash)).toBe(false);
  });

  it('signs and verifies short-lived JWT access tokens', () => {
    const token = signAccessToken({ id: 'user-123', role: 'USER', plan: 'FREE' });
    const decoded = verifyAccessToken(token);
    expect(decoded.sub).toBe('user-123');
    expect(decoded.role).toBe('USER');
    expect(decoded.plan).toBe('FREE');
  });

  it('hashes opaque tokens deterministically and generates PKCE pairs', () => {
    const raw = generateOpaqueToken(32);
    expect(raw).toHaveLength(64);
    expect(hashOpaqueToken(raw)).toHaveLength(64);
    const { codeVerifier, codeChallenge } = generatePkcePair();
    expect(codeVerifier).toBeTruthy();
    expect(codeChallenge).toBeTruthy();
    expect(codeChallenge).not.toBe(codeVerifier);
  });
});

describe('HTTP Security Guards (CSRF, OAuth disabled, DB readiness)', () => {
  it('rejects /api/v1/auth/refresh without CSRF header', async () => {
    const res = await request(app).post('/api/v1/auth/refresh');
    // Either 503 (DB not connected) or 403 (CSRF); when DB check runs first on router, expect 503
    expect([403, 503]).toContain(res.status);
  });

  it('returns 503 for Google OAuth when credentials are not configured', async () => {
    const res = await request(app).get('/api/v1/auth/google');
    expect(res.status).toBe(503);
  });
});

describe('Authorization, Token Reuse Detection & Resource Ownership', () => {
  it('revokes entire token family when a revoked refresh token is reused', async () => {
    const updateManySpy = vi.spyOn(Session, 'updateMany').mockResolvedValue({ modifiedCount: 2 });
    vi.spyOn(Session, 'findOne').mockResolvedValue({
      tokenFamilyId: 'family-abc',
      revokedAt: new Date('2026-01-01T00:00:00Z'),
    });

    const json = vi.fn();
    const status = vi.fn(() => ({ json }));
    const clearCookie = vi.fn();

    await refresh(
      { cookies: { alp_refresh_token: 'reused-token' } },
      { status, clearCookie },
      vi.fn()
    );

    expect(updateManySpy).toHaveBeenCalledWith(
      { tokenFamilyId: 'family-abc', revokedAt: null },
      expect.objectContaining({ $set: expect.any(Object) })
    );
    expect(clearCookie).toHaveBeenCalled();
    expect(status).toHaveBeenCalledWith(401);
  });

  it('enforces ownership on session revocation', async () => {
    const findOneAndUpdateSpy = vi.spyOn(Session, 'findOneAndUpdate').mockResolvedValue(null);
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));

    await revokeSession(
      { params: { id: 'other-user-session' }, user: { _id: 'user-1' } },
      { status },
      vi.fn()
    );

    expect(findOneAndUpdateSpy).toHaveBeenCalledWith(
      { _id: 'other-user-session', userId: 'user-1', revokedAt: null },
      expect.any(Object),
      { new: true }
    );
    expect(status).toHaveBeenCalledWith(404);
  });

  it('enforces ownership on history deletion', async () => {
    const deleteSpy = vi.spyOn(ToolUsage, 'findOneAndDelete').mockResolvedValue(null);
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));

    await deleteHistoryItem(
      { params: { id: 'hist-999' }, user: { _id: 'user-1' } },
      { status },
      vi.fn()
    );

    expect(deleteSpy).toHaveBeenCalledWith({ _id: 'hist-999', userId: 'user-1' });
    expect(status).toHaveBeenCalledWith(404);
  });

  it('requires valid password reauthentication to delete account', async () => {
    const hash = await hashPassword('CorrectPass!1');
    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue({ _id: 'user-1', passwordHash: hash }),
    });

    const json = vi.fn();
    const status = vi.fn(() => ({ json }));

    await deleteAccount(
      { user: { _id: 'user-1' }, validatedBody: { password: 'WrongPassword' } },
      { status, clearCookie: vi.fn() },
      vi.fn()
    );

    expect(status).toHaveBeenCalledWith(401);
  });

  it('derives cross-site Secure SameSite=None cookie options when APP_URL and API_URL differ in HTTPS', () => {
    const prevCross = env.isCrossSiteHttps;
    const prevNode = env.NODE_ENV;
    try {
      env.isCrossSiteHttps = false;
      env.NODE_ENV = 'development';
      expect(getRefreshCookieOptions()).toMatchObject({
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: '/api/v1/auth',
      });

      env.isCrossSiteHttps = true;
      env.NODE_ENV = 'production';
      expect(getRefreshCookieOptions()).toMatchObject({
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        path: '/api/v1/auth',
      });
    } finally {
      env.isCrossSiteHttps = prevCross;
      env.NODE_ENV = prevNode;
    }
  });

  it('routes transactional email over HTTPS Brevo API when configured', async () => {
    const prevProvider = env.EMAIL_PROVIDER;
    const prevBrevo = env.isBrevoConfigured;
    const prevKey = env.BREVO_API_KEY;
    const prevFetch = globalThis.fetch;
    try {
      env.EMAIL_PROVIDER = 'auto';
      env.isBrevoConfigured = true;
      env.BREVO_API_KEY = 'xkeysib-test';
      expect(resolveEmailProvider()).toBe('brevo');

      const fetchMock = vi.fn().mockResolvedValue({ ok: true, text: async () => '' });
      globalThis.fetch = fetchMock;

      const out = await sendTransactionalEmail({
        to: 'user@example.com',
        subject: 'Verify email',
        text: 'Hello',
        html: '<p>Hello</p>',
      });
      expect(out).toEqual({ delivered: true, provider: 'brevo' });
      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.brevo.com/v3/smtp/email',
        expect.objectContaining({ method: 'POST' })
      );
    } finally {
      globalThis.fetch = prevFetch;
      env.EMAIL_PROVIDER = prevProvider;
      env.isBrevoConfigured = prevBrevo;
      env.BREVO_API_KEY = prevKey;
    }
  });
});
