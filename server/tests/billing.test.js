import crypto from 'node:crypto';
import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { requirePlan } from '../src/middlewares/auth.js';
import { Payment } from '../src/models/Payment.js';
import { PaymentWebhookEvent } from '../src/models/PaymentWebhookEvent.js';
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from '../src/services/razorpay.service.js';
import { verifyPayment, handleRazorpayWebhook } from '../src/controllers/billing.controller.js';

const app = createApp();

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Razorpay HMAC Signature & Webhook Verification', () => {
  it('verifies valid payment signatures and rejects tampered ones', () => {
    const secret = 'rzp_test_secret_123';
    const orderId = 'order_abc';
    const paymentId = 'pay_xyz';
    const validSig = crypto
      .createHmac('sha256', secret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    expect(
      verifyRazorpayPaymentSignature({ orderId, paymentId, signature: validSig, secret })
    ).toBe(true);
    expect(
      verifyRazorpayPaymentSignature({ orderId, paymentId, signature: 'tampered', secret })
    ).toBe(false);
  });

  it('verifies raw-body webhook signatures and handles duplicate events idempotently', async () => {
    const prevSecret = env.RAZORPAY_WEBHOOK_SECRET;
    env.RAZORPAY_WEBHOOK_SECRET = 'whsec_test_123';

    const rawBody = Buffer.from(
      JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_1', order_id: 'ord_1' } } } })
    );
    const sig = crypto
      .createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest('hex');

    expect(verifyRazorpayWebhookSignature({ rawBody, signature: sig })).toBe(true);
    expect(verifyRazorpayWebhookSignature({ rawBody, signature: 'bad' })).toBe(false);

    vi.spyOn(PaymentWebhookEvent, 'findOne').mockResolvedValue({ _id: 'evt-existing' });
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));

    await handleRazorpayWebhook(
      {
        headers: { 'x-razorpay-signature': sig, 'x-razorpay-event-id': 'evt_123' },
        body: rawBody,
      },
      { status },
      vi.fn()
    );

    expect(status).toHaveBeenCalledWith(200);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Duplicate webhook ignored' })
    );
    env.RAZORPAY_WEBHOOK_SECRET = prevSecret;
  });

  it('marks payment FAILED and does not activate plan on invalid signature', async () => {
    const save = vi.fn();
    vi.spyOn(Payment, 'findOne').mockResolvedValue({
      providerOrderId: 'ord_1',
      status: 'CREATED',
      save,
    });

    const json = vi.fn();
    const status = vi.fn(() => ({ json }));

    await verifyPayment(
      {
        user: { _id: 'u1' },
        validatedBody: { orderId: 'ord_1', paymentId: 'pay_1', signature: 'invalid_sig' },
      },
      { status },
      vi.fn()
    );

    expect(save).toHaveBeenCalled();
    expect(status).toHaveBeenCalledWith(400);
  });
});

describe('Plan Entitlements & Public Plans API', () => {
  it('requirePlan rejects FREE user with 403 and allows PRO user', () => {
    const mw = requirePlan('PRO', 'BUSINESS');
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));
    const next = vi.fn();

    mw({ user: { plan: 'FREE' } }, { status }, next);
    expect(status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();

    mw({ user: { plan: 'PRO' } }, { status }, next);
    expect(next).toHaveBeenCalled();
  });

  it('GET /api/v1/plans returns configured plans and paymentsEnabled flag', async () => {
    const res = await request(app).get('/api/v1/plans');
    expect(res.status).toBe(200);
    expect(res.body.data.plans).toHaveLength(3);
    expect(res.body.data.paymentsEnabled).toBe(false);
  });
});
