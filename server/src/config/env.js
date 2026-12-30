import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
if (process.env.NODE_ENV !== 'test') {
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });
  dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
}

const optionalUrl = z.union([z.literal(''), z.string().url()]);
const optionalMongoUri = z
  .string()
  .optional()
  .default('')
  .refine(
    (val) => !val || val.startsWith('mongodb://') || val.startsWith('mongodb+srv://'),
    'MONGODB_URI must start with mongodb:// or mongodb+srv://'
  );

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  APP_URL: z.string().url().default('http://localhost:5173'),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  API_URL: z.string().url().default('http://localhost:5000'),
  MONGODB_URI: optionalMongoUri,
  JWT_ACCESS_SECRET: z.string().optional().default(''),
  JWT_REFRESH_SECRET: z.string().optional().default(''),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_TTL: z.string().default('7d'),
  GOOGLE_CLIENT_ID: z.string().optional().default(''),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(''),
  GOOGLE_CALLBACK_URL: optionalUrl.optional().default(''),
  EMAIL_PROVIDER: z.enum(['auto', 'smtp', 'brevo', 'resend']).default('auto'),
  BREVO_API_KEY: z.string().optional().default(''),
  RESEND_API_KEY: z.string().optional().default(''),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  SMTP_FROM: z.string().optional().default('noreply@alptools.local'),
  GEMINI_API_KEY: z.string().optional().default(''),
  GEMINI_MODEL: z.string().default('gemini-3.5-flash-lite'),
  RAZORPAY_KEY_ID: z.string().optional().default(''),
  RAZORPAY_KEY_SECRET: z.string().optional().default(''),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional().default(''),
  DOCUMENT_WORKER_URL: optionalUrl.optional().default(''),
  WORKER_SHARED_SECRET: z.string().optional().default(''),
  WORKER_TIMEOUT_MS: z.coerce.number().int().positive().default(65000),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  REDIS_URL: z.string().optional().default(''),
  SENTRY_DSN: z.string().optional().default(''),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
    .default('info'),
  MAX_UPLOAD_SIZE_MB: z.coerce.number().positive().default(5),
  FILE_RETENTION_MINUTES: z.coerce.number().positive().default(30),
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', z.flattenError(parsed.error).fieldErrors);
  process.exit(1);
}

const data = parsed.data;

if (data.NODE_ENV === 'production') {
  if (data.JWT_ACCESS_SECRET.length < 32 || data.JWT_REFRESH_SECRET.length < 32) {
    console.error(
      'JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be at least 32 characters in production.'
    );
    process.exit(1);
  }
  if (data.JWT_ACCESS_SECRET === data.JWT_REFRESH_SECRET) {
    console.error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be distinct in production.');
    process.exit(1);
  }
}

let isCrossSiteHttps = false;
try {
  const appOrigin = new URL(data.APP_URL);
  const apiOrigin = new URL(data.API_URL);
  isCrossSiteHttps =
    data.NODE_ENV === 'production' &&
    appOrigin.protocol === 'https:' &&
    apiOrigin.protocol === 'https:' &&
    appOrigin.origin !== apiOrigin.origin;
} catch {
  isCrossSiteHttps = false;
}

export const env = {
  ...data,
  isCrossSiteHttps,
  JWT_ACCESS_SECRET: data.JWT_ACCESS_SECRET || 'dev-only-access-secret-change-in-production-32b',
  JWT_REFRESH_SECRET: data.JWT_REFRESH_SECRET || 'dev-only-refresh-secret-change-in-production-32b',
  isGoogleOAuthConfigured: Boolean(
    data.GOOGLE_CLIENT_ID && data.GOOGLE_CLIENT_SECRET && data.GOOGLE_CALLBACK_URL
  ),
  isSmtpConfigured: Boolean(data.SMTP_HOST && data.SMTP_USER && data.SMTP_PASS),
  isBrevoConfigured: Boolean(data.BREVO_API_KEY),
  isResendConfigured: Boolean(data.RESEND_API_KEY),
  isEmailConfigured: Boolean(
    data.BREVO_API_KEY ||
      data.RESEND_API_KEY ||
      (data.SMTP_HOST && data.SMTP_USER && data.SMTP_PASS)
  ),
  isGeminiConfigured: Boolean(data.GEMINI_API_KEY),
  isRazorpayConfigured: Boolean(data.RAZORPAY_KEY_ID && data.RAZORPAY_KEY_SECRET),
  isWorkerConfigured: Boolean(data.DOCUMENT_WORKER_URL && data.WORKER_SHARED_SECRET),
  allowedOrigins: data.CLIENT_URL.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};
