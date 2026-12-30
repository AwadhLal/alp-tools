import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

let transporter = null;

function getTransporter() {
  if (!env.isSmtpConfigured) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

export async function sendTransactionalEmail({ to, subject, text, html }) {
  const mailer = getTransporter();
  if (!mailer) {
    logger.info({ to, subject }, 'SMTP not configured; skipping email delivery');
    return { delivered: false, reason: 'SMTP_NOT_CONFIGURED' };
  }

  await mailer.sendMail({
    from: env.SMTP_FROM,
    to,
    subject,
    text,
    html,
  });

  return { delivered: true };
}

export async function verifySmtpConnection() {
  const mailer = getTransporter();
  if (!mailer) return { configured: false, connected: false };
  try {
    await mailer.verify();
    return { configured: true, connected: true };
  } catch {
    return { configured: true, connected: false };
  }
}
