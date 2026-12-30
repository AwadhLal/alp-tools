import { env } from '../config/env.js';

const TRANSIENT_STATUSES = new Set([429, 503]);

function createAiError(message, statusCode, code) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
}

export async function callGemini({
  systemInstruction,
  userPrompt,
  maxOutputTokens = 1500,
  temperature = 0.4,
  expectJson = false,
  timeoutMs = 25000,
}) {
  if (!env.isGeminiConfigured) {
    throw createAiError(
      'AI service is not configured. Set GEMINI_API_KEY on the server.',
      503,
      'AI_NOT_CONFIGURED'
    );
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    env.GEMINI_MODEL
  )}:generateContent`;

  const payload = {
    system_instruction: {
      parts: [{ text: systemInstruction }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      temperature,
      maxOutputTokens,
      ...(expectJson ? { responseMimeType: 'application/json' } : {}),
    },
  };

  let lastErr = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': env.GEMINI_API_KEY,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (TRANSIENT_STATUSES.has(res.status) && attempt === 0) {
        await new Promise((r) => setTimeout(r, 800));
        continue;
      }

      if (!res.ok) {
        throw createAiError(
          `AI provider returned status ${res.status}`,
          res.status === 429 ? 429 : 502,
          'AI_PROVIDER_ERROR'
        );
      }

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        throw createAiError('AI provider returned an empty response', 502, 'AI_EMPTY_RESPONSE');
      }

      const totalTokens = Number(data?.usageMetadata?.totalTokenCount || 0);
      return { text, totalTokens };
    } catch (err) {
      clearTimeout(timer);
      if (err.name === 'AbortError') {
        lastErr = createAiError('AI request timed out', 504, 'AI_TIMEOUT');
        break;
      }
      lastErr = err;
      if (err.statusCode && err.statusCode !== 429 && err.statusCode !== 503) {
        break;
      }
    }
  }

  throw lastErr || createAiError('AI provider request failed', 502, 'AI_PROVIDER_ERROR');
}
