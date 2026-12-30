import { UsageQuota } from '../models/UsageQuota.js';

const PLAN_DAILY_AI_LIMITS = {
  FREE: 15,
  PRO: 150,
  BUSINESS: 500,
};

export function getUtcDayBounds(now = new Date()) {
  const periodStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const periodEnd = new Date(periodStart.getTime() + 24 * 60 * 60 * 1000);
  return { periodStart, periodEnd };
}

export function getPlanDailyLimit(plan = 'FREE') {
  return PLAN_DAILY_AI_LIMITS[plan] ?? PLAN_DAILY_AI_LIMITS.FREE;
}

export async function checkAndIncrementAiQuota(user, toolId) {
  const limit = getPlanDailyLimit(user.plan);
  const { periodStart, periodEnd } = getUtcDayBounds();

  const existing = await UsageQuota.findOne({
    userId: user._id,
    toolId: 'ai_daily_total',
    periodStart,
  });

  if (existing && existing.usageCount >= limit) {
    return {
      allowed: false,
      used: existing.usageCount,
      limit,
      resetAt: periodEnd.toISOString(),
    };
  }

  const updated = await UsageQuota.findOneAndUpdate(
    { userId: user._id, toolId: 'ai_daily_total', periodStart },
    {
      $setOnInsert: { periodEnd },
      $inc: { usageCount: 1 },
    },
    { upsert: true, new: true }
  );

  // Also record per-tool breakdown
  await UsageQuota.findOneAndUpdate(
    { userId: user._id, toolId, periodStart },
    {
      $setOnInsert: { periodEnd },
      $inc: { usageCount: 1 },
    },
    { upsert: true }
  );

  return {
    allowed: true,
    used: updated.usageCount,
    limit,
    remaining: Math.max(0, limit - updated.usageCount),
    resetAt: periodEnd.toISOString(),
  };
}

export async function recordAiTokenUsage(userId, toolId, tokens = 0) {
  if (!tokens || tokens <= 0) return;
  const { periodStart } = getUtcDayBounds();
  // Approximate blended cost estimate for flash-tier models
  const estimatedCostUsd = Number(((tokens / 1_000_000) * 0.35).toFixed(6));

  await UsageQuota.updateOne(
    { userId, toolId: 'ai_daily_total', periodStart },
    { $inc: { tokenUsage: tokens, estimatedCostUsd } }
  );
  await UsageQuota.updateOne(
    { userId, toolId, periodStart },
    { $inc: { tokenUsage: tokens, estimatedCostUsd } }
  );
}
