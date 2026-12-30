import { env } from '../config/env.js';
import { PLAN_MAP, SUBSCRIPTION_PLANS } from '../constants/plans.js';
import { User } from '../models/User.js';
import { Subscription } from '../models/Subscription.js';
import { Payment } from '../models/Payment.js';
import { PaymentWebhookEvent } from '../models/PaymentWebhookEvent.js';
import {
  createRazorpayOrder,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from '../services/razorpay.service.js';
import { sendError, sendSuccess } from '../utils/apiResponse.js';

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

async function activateUserPlan(userId, planId) {
  const now = new Date();
  const periodEnd = new Date(now.getTime() + THIRTY_DAYS_MS);

  await Promise.all([
    User.updateOne({ _id: userId }, { $set: { plan: planId } }),
    Subscription.findOneAndUpdate(
      { userId },
      {
        $set: {
          plan: planId,
          provider: 'RAZORPAY',
          status: 'ACTIVE',
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
          cancelAtPeriodEnd: false,
        },
      },
      { upsert: true, new: true }
    ),
  ]);
}

export function listPlans(_req, res) {
  const razorpayMode = env.RAZORPAY_KEY_ID.startsWith('rzp_live_')
    ? 'live'
    : env.RAZORPAY_KEY_ID.startsWith('rzp_test_')
    ? 'test'
    : 'none';

  return sendSuccess(res, {
    message: 'Plans fetched',
    data: {
      plans: SUBSCRIPTION_PLANS,
      paymentsEnabled: env.isRazorpayConfigured,
      razorpayMode,
    },
  });
}

export async function getMySubscription(req, res, next) {
  try {
    const sub = await Subscription.findOne({ userId: req.user._id });
    return sendSuccess(res, {
      message: 'Subscription fetched',
      data: {
        subscription: sub || {
          plan: req.user.plan || 'FREE',
          status: 'ACTIVE',
          currentPeriodEnd: null,
          cancelAtPeriodEnd: false,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function cancelMySubscription(req, res, next) {
  try {
    const sub = await Subscription.findOneAndUpdate(
      { userId: req.user._id, status: 'ACTIVE' },
      { $set: { cancelAtPeriodEnd: true } },
      { new: true }
    );

    if (!sub) {
      return sendError(res, {
        statusCode: 404,
        message: 'No active paid subscription found',
        code: 'SUBSCRIPTION_NOT_FOUND',
      });
    }

    return sendSuccess(res, {
      message: 'Subscription will cancel at the end of the current billing period',
      data: { subscription: sub },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createPaymentOrder(req, res, next) {
  try {
    const { planId } = req.validatedBody;
    const plan = PLAN_MAP[planId];
    if (!plan || plan.amountMinor <= 0) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid paid subscription plan',
        code: 'INVALID_PLAN',
      });
    }

    const order = await createRazorpayOrder({
      amountMinor: plan.amountMinor,
      currency: plan.currency,
      receipt: `alp_${req.user._id.toString().slice(-8)}_${Date.now()}`,
    });

    await Payment.create({
      userId: req.user._id,
      providerOrderId: order.id,
      planId: plan.id,
      amountMinor: plan.amountMinor,
      currency: plan.currency,
      status: 'CREATED',
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Payment order created',
      data: {
        orderId: order.id,
        amountMinor: plan.amountMinor,
        currency: plan.currency,
        keyId: env.RAZORPAY_KEY_ID,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function verifyPayment(req, res, next) {
  try {
    const { orderId, paymentId, signature } = req.validatedBody;
    const payment = await Payment.findOne({ providerOrderId: orderId, userId: req.user._id });
    if (!payment) {
      return sendError(res, {
        statusCode: 404,
        message: 'Payment order not found',
        code: 'PAYMENT_NOT_FOUND',
      });
    }

    if (payment.status === 'VERIFIED') {
      return sendSuccess(res, {
        message: 'Payment already verified',
        data: { plan: payment.planId },
      });
    }

    const valid = verifyRazorpayPaymentSignature({ orderId, paymentId, signature });
    if (!valid) {
      payment.status = 'FAILED';
      await payment.save();
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid payment signature',
        code: 'INVALID_SIGNATURE',
      });
    }

    payment.providerPaymentId = paymentId;
    payment.status = 'VERIFIED';
    payment.verifiedAt = new Date();
    await payment.save();

    await activateUserPlan(req.user._id, payment.planId);

    return sendSuccess(res, {
      message: `Subscription activated (${payment.planId})`,
      data: { plan: payment.planId },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPaymentHistory(req, res, next) {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    return sendSuccess(res, { message: 'Payment history fetched', data: { payments } });
  } catch (err) {
    return next(err);
  }
}

export async function handleRazorpayWebhook(req, res, next) {
  try {
    if (!env.RAZORPAY_WEBHOOK_SECRET) {
      return sendError(res, {
        statusCode: 503,
        message: 'Webhook secret not configured',
        code: 'WEBHOOK_NOT_CONFIGURED',
      });
    }

    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.body;
    const valid = verifyRazorpayWebhookSignature({ rawBody, signature });
    if (!valid) {
      return sendError(res, {
        statusCode: 400,
        message: 'Invalid webhook signature',
        code: 'INVALID_WEBHOOK_SIGNATURE',
      });
    }

    const payload = JSON.parse(rawBody.toString('utf8'));
    const eventId = req.headers['x-razorpay-event-id'] || payload?.payload?.payment?.entity?.id || '';
    const eventType = payload?.event || 'unknown';

    if (eventId) {
      const existing = await PaymentWebhookEvent.findOne({ provider: 'RAZORPAY', eventId });
      if (existing) {
        return sendSuccess(res, { message: 'Duplicate webhook ignored' });
      }
      await PaymentWebhookEvent.create({
        provider: 'RAZORPAY',
        eventId,
        eventType,
        processingStatus: 'PROCESSED',
      });
    }

    const entity = payload?.payload?.payment?.entity;
    if (eventType === 'payment.captured' && entity?.order_id) {
      const payment = await Payment.findOne({ providerOrderId: entity.order_id });
      if (payment && payment.status !== 'VERIFIED') {
        payment.providerPaymentId = entity.id;
        payment.status = 'VERIFIED';
        payment.verifiedAt = new Date();
        await payment.save();
        await activateUserPlan(payment.userId, payment.planId);
      }
    } else if (eventType === 'payment.failed' && entity?.order_id) {
      await Payment.updateOne(
        { providerOrderId: entity.order_id, status: 'CREATED' },
        { $set: { status: 'FAILED' } }
      );
    }

    return sendSuccess(res, { message: 'Webhook processed' });
  } catch (err) {
    return next(err);
  }
}
