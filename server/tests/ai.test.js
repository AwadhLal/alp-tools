import { describe, it, expect, vi, afterEach } from 'vitest';
import { env } from '../src/config/env.js';
import { UsageQuota } from '../src/models/UsageQuota.js';
import { checkAndIncrementAiQuota, getPlanDailyLimit } from '../src/services/aiQuota.service.js';
import { callGemini } from '../src/services/gemini.service.js';
import { resumeAnalyzer } from '../src/controllers/ai.controller.js';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Gemini AI Service & Configuration', () => {
  it('throws 503 AI_NOT_CONFIGURED when GEMINI_API_KEY is missing (no fake responses)', async () => {
    const prev = env.isGeminiConfigured;
    env.isGeminiConfigured = false;
    await expect(
      callGemini({ systemInstruction: 'test', userPrompt: 'hello' })
    ).rejects.toMatchObject({
      statusCode: 503,
      code: 'AI_NOT_CONFIGURED',
    });
    env.isGeminiConfigured = prev;
  });

  it('enforces plan-based daily AI quotas', async () => {
    expect(getPlanDailyLimit('FREE')).toBe(15);
    expect(getPlanDailyLimit('PRO')).toBe(150);
    expect(getPlanDailyLimit('BUSINESS')).toBe(500);

    vi.spyOn(UsageQuota, 'findOne').mockResolvedValue({ usageCount: 15 });
    const quota = await checkAndIncrementAiQuota({ _id: 'u1', plan: 'FREE' }, 'ai-email-writer');
    expect(quota.allowed).toBe(false);
    expect(quota.used).toBe(15);
    expect(quota.limit).toBe(15);
  });

  it('rejects malformed structured AI output with 502 AI_INVALID_OUTPUT', async () => {
    const prevCfg = env.isGeminiConfigured;
    const prevKey = env.GEMINI_API_KEY;
    env.isGeminiConfigured = true;
    env.GEMINI_API_KEY = 'test-key-in-unit-test';

    vi.spyOn(UsageQuota, 'findOne').mockResolvedValue(null);
    vi.spyOn(UsageQuota, 'findOneAndUpdate').mockResolvedValue({ usageCount: 1 });
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'not-valid-json' }] } }],
      }),
    });

    const json = vi.fn();
    const status = vi.fn(() => ({ json }));

    await resumeAnalyzer(
      {
        user: { _id: 'u1', plan: 'FREE' },
        validatedBody: { resumeText: 'A'.repeat(40), jobDescription: 'B'.repeat(30) },
      },
      { status },
      vi.fn()
    );

    expect(status).toHaveBeenCalledWith(502);
    env.isGeminiConfigured = prevCfg;
    env.GEMINI_API_KEY = prevKey;
  });
});
