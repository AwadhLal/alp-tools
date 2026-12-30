import crypto from 'node:crypto';
import { env } from '../config/env.js';

function safeTimingEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyRazorpayPaymentSignature({
  orderId,
  paymentId,
  signature,
  secret = env.RAZORPAY_KEY_SECRET,
}) {
  if (!secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return safeTimingEqual(expected, signature);
}

export function verifyRazorpayWebhookSignature({
  rawBody,
  signature,
  secret = env.RAZORPAY_WEBHOOK_SECRET,
}) {
  if (!secret || !rawBody) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  return safeTimingEqual(expected, signature);
}

export async function createRazorpayOrder({ amountMinor, currency = 'INR', receipt }) {
  if (!env.isRazorpayConfigured) {
    const err = new Error('Payments are not configured on this server.');
    err.statusCode = 503;
    err.code = 'PAYMENTS_NOT_CONFIGURED';
    throw err;
  }

  const auth = Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString('base64');
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountMinor,
      currency,
      receipt,
    }),
  });

  if (!res.ok) {
    const err = new Error('Failed to create Razorpay order');
    err.statusCode = 502;
    err.code = 'PAYMENT_PROVIDER_ERROR';
    throw err;
  }

  return res.json();
}
