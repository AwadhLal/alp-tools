import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

let transporter = null;

function parseSender(rawFrom) {
  const str = String(rawFrom || 'ALP Tools <noreply@alptools.local>').trim();
  const match = str.match(/^(.+?)\s*<([^>]+)>$/);
  if (match) {
    return { name: match[1].replace(/^"|"$/g, '').trim(), email: match[2].trim() };
  }
  return { name: 'ALP Tools', email: str };
}

export function resolveEmailProvider() {
  if (env.EMAIL_PROVIDER !== 'auto') {
    if (env.EMAIL_PROVIDER === 'brevo' && env.isBrevoConfigured) return 'brevo';
    if (env.EMAIL_PROVIDER === 'resend' && env.isResendConfigured) return 'resend';
    if (env.EMAIL_PROVIDER === 'smtp' && env.isSmtpConfigured) return 'smtp';
    return null;
  }
  // Prefer HTTPS email providers when configured because free hosts (e.g. Render Free) block outbound SMTP ports
  if (env.isBrevoConfigured) return 'brevo';
  if (env.isResendConfigured) return 'resend';
  if (env.isSmtpConfigured) return 'smtp';
  return null;
}

function getTransporter() {
  if (!env.isSmtpConfigured) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

async function sendViaBrevo({ to, subject, text, html }) {
  const sender = parseSender(env.SMTP_FROM);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender,
        to: [{ email: to }],
        subject,
        textContent: text,
        htmlContent: html,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`Brevo API error (${res.status}): ${errBody.slice(0, 200)}`);
    }
    return { delivered: true, provider: 'brevo' };
  } finally {
    clearTimeout(timer);
  }
}

async function sendViaResend({ to, subject, text, html }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: env.SMTP_FROM,
        to: [to],
        subject,
        text,
        html,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`Resend API error (${res.status}): ${errBody.slice(0, 200)}`);
    }
    return { delivered: true, provider: 'resend' };
  } finally {
    clearTimeout(timer);
  }
}

export async function sendTransactionalEmail({ to, subject, text, html }) {
  const provider = resolveEmailProvider();
  if (!provider) {
    logger.info({ to, subject }, 'Email provider not configured; skipping email delivery');
    return { delivered: false, reason: 'EMAIL_NOT_CONFIGURED' };
  }

  if (provider === 'brevo') {
    return sendViaBrevo({ to, subject, text, html });
  }

  if (provider === 'resend') {
    return sendViaResend({ to, subject, text, html });
  }

  const mailer = getTransporter();
  await mailer.sendMail({
    from: env.SMTP_FROM,
    to,
    subject,
    text,
    html,
  });

  return { delivered: true, provider: 'smtp' };
}

export async function verifySmtpConnection() {
  const provider = resolveEmailProvider();
  if (!provider) return { configured: false, connected: false, provider: null };

  if (provider === 'brevo' || provider === 'resend') {
    return { configured: true, connected: true, provider };
  }

  const mailer = getTransporter();
  try {
    await mailer.verify();
    return { configured: true, connected: true, provider: 'smtp' };
  } catch {
    return { configured: true, connected: false, provider: 'smtp' };
  }
}
