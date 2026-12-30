import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { requireAdminMfa } from '../src/middlewares/auth.js';
import { disableMfa } from '../src/controllers/mfa.controller.js';
import {
  buildOtpAuthUri,
  decryptMfaSecret,
  encryptMfaSecret,
  generateRecoveryCodes,
  generateTotpCode,
  generateTotpSecret,
  hashRecoveryCode,
  verifyTotpCode,
} from '../src/services/mfa.service.js';

const app = createApp();

describe('TOTP MFA Service & Encryption', () => {
  it('generates and verifies TOTP codes and prevents replay on the same step', () => {
    const secret = generateTotpSecret();
    const uri = buildOtpAuthUri({ secret, email: 'admin@alptools.local' });
    expect(uri).toContain('otpauth://totp/');
    expect(uri).toContain('secret=');

    const nowMs = 1_700_000_000_000;
    const step = Math.floor(nowMs / 1000 / 30);
    const code = generateTotpCode(secret, step);

    const first = verifyTotpCode({ secret, code, lastUsedStep: -1, nowMs });
    expect(first.valid).toBe(true);
    expect(first.step).toBe(step);

    // Replay with same step must fail
    const replay = verifyTotpCode({ secret, code, lastUsedStep: first.step, nowMs });
    expect(replay.valid).toBe(false);

    // Invalid code must fail
    const bad = verifyTotpCode({ secret, code: '000000', lastUsedStep: -1, nowMs });
    expect(bad.valid).toBe(false);
  });

  it('encrypts and decrypts MFA secrets with AES-256-GCM', () => {
    const secret = generateTotpSecret();
    const encrypted = encryptMfaSecret(secret);
    expect(encrypted).not.toContain(secret);
    expect(decryptMfaSecret(encrypted)).toBe(secret);
  });

  it('generates 8 one-time recovery codes and hashes them', () => {
    const { plainCodes, hashes } = generateRecoveryCodes(8);
    expect(plainCodes).toHaveLength(8);
    expect(hashes).toHaveLength(8);
    expect(hashRecoveryCode(plainCodes[0])).toBe(hashes[0]);
  });
});

describe('Admin MFA Enforcement & Integration Status', () => {
  it('requireAdminMfa blocks unenrolled or unverified admin sessions', () => {
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));
    const next = vi.fn();

    requireAdminMfa({ user: { role: 'ADMIN', mfaEnabled: false }, auth: {} }, { status }, next);
    expect(status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();

    requireAdminMfa(
      { user: { role: 'ADMIN', mfaEnabled: true }, auth: { mfaVerified: false } },
      { status },
      next
    );
    expect(status).toHaveBeenCalledTimes(2);
    expect(next).not.toHaveBeenCalled();

    requireAdminMfa(
      { user: { role: 'ADMIN', mfaEnabled: true }, auth: { mfaVerified: true } },
      { status },
      next
    );
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('blocks disabling MFA for ADMIN and SUPER_ADMIN accounts', async () => {
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));
    await disableMfa(
      { user: { role: 'SUPER_ADMIN' }, validatedBody: { password: 'x' } },
      { status },
      vi.fn()
    );
    expect(status).toHaveBeenCalledWith(400);
  });

  it('GET /api/v1/site/integrations-status returns safe status without secrets', async () => {
    const res = await request(app).get('/api/v1/site/integrations-status');
    expect(res.status).toBe(200);
    expect(res.body.data.integrations).toMatchObject({
      database: 'unavailable',
      ai: 'disabled',
      payments: 'disabled',
      oauth: 'disabled',
      email: 'disabled',
      documentWorker: 'disabled',
    });
    expect(res.body.data.subsystems).toMatchObject({
      database: 'not_configured',
      smtp: 'not_configured',
      googleOAuth: 'not_configured',
      gemini: 'not_configured',
      razorpay: 'not_configured',
      documentWorker: 'not_configured',
      backgroundRemover: 'not_configured',
      ocrAssets: 'healthy',
    });
  });
});
