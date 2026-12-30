#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SERVER_ENV_PATH = path.join(ROOT, 'server', '.env');
const CLIENT_ENV_PATH = path.join(ROOT, 'client', '.env');
const WORKER_ENV_PATH = path.join(ROOT, 'workers', 'document-processor', '.env');
const ROOT_ENV_PATH = path.join(ROOT, '.env');

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  const map = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    map[key] = val;
  }
  return map;
}

function writeEnvFile(filePath, entries) {
  const content =
    Object.entries(entries)
      .map(([k, v]) => `${k}=${v}`)
      .join('\n') + '\n';
  fs.writeFileSync(filePath, content, { encoding: 'utf8', mode: 0o600 });
}

function maskPresence(val) {
  return val ? '[CONFIGURED]' : '[MISSING]';
}

function isValidUrl(val) {
  try {
    const u = new URL(val);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((resolve) => rl.question(q, (ans) => resolve(ans.trim())));

async function promptSecretValue(label, currentVal) {
  const status = currentVal ? '(already set; press Enter to keep)' : '(leave empty to keep disabled)';
  const val = await ask(`${label} ${status}: `);
  return val || currentVal || '';
}

async function main() {
  console.log('\n=== ALP Tools Interactive Environment Setup Wizard ===');
  console.log('Secrets are stored only in server/.env (gitignored) and never printed.\n');

  const mode = (await ask('Target environment? [local/staging] (default: local): ')) || 'local';
  const isStaging = mode.toLowerCase() === 'staging';

  const existingServer = parseEnvFile(SERVER_ENV_PATH);
  const existingClient = parseEnvFile(CLIENT_ENV_PATH);

  const serverEnv = {
    NODE_ENV: isStaging ? 'production' : existingServer.NODE_ENV || 'development',
    PORT: existingServer.PORT || '5000',
    APP_URL: existingServer.APP_URL || 'http://localhost:5173',
    CLIENT_URL: existingServer.CLIENT_URL || 'http://localhost:5173',
    API_URL: existingServer.API_URL || 'http://localhost:5000',
    MONGODB_URI: existingServer.MONGODB_URI || '',
    JWT_ACCESS_SECRET: existingServer.JWT_ACCESS_SECRET || '',
    JWT_REFRESH_SECRET: existingServer.JWT_REFRESH_SECRET || '',
    ACCESS_TOKEN_TTL: existingServer.ACCESS_TOKEN_TTL || '15m',
    REFRESH_TOKEN_TTL: existingServer.REFRESH_TOKEN_TTL || '7d',
    GOOGLE_CLIENT_ID: existingServer.GOOGLE_CLIENT_ID || '',
    GOOGLE_CLIENT_SECRET: existingServer.GOOGLE_CLIENT_SECRET || '',
    GOOGLE_CALLBACK_URL:
      existingServer.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/v1/auth/google/callback',
    SMTP_HOST: existingServer.SMTP_HOST || 'smtp.gmail.com',
    SMTP_PORT: existingServer.SMTP_PORT || '587',
    SMTP_USER: existingServer.SMTP_USER || '',
    SMTP_PASS: existingServer.SMTP_PASS || '',
    SMTP_FROM: existingServer.SMTP_FROM || 'noreply@alptools.local',
    GEMINI_API_KEY: existingServer.GEMINI_API_KEY || '',
    GEMINI_MODEL: existingServer.GEMINI_MODEL || 'gemini-3.5-flash-lite',
    RAZORPAY_KEY_ID: existingServer.RAZORPAY_KEY_ID || '',
    RAZORPAY_KEY_SECRET: existingServer.RAZORPAY_KEY_SECRET || '',
    RAZORPAY_WEBHOOK_SECRET: existingServer.RAZORPAY_WEBHOOK_SECRET || '',
    DOCUMENT_WORKER_URL: existingServer.DOCUMENT_WORKER_URL || 'http://127.0.0.1:8001',
    WORKER_SHARED_SECRET: existingServer.WORKER_SHARED_SECRET || '',
    WORKER_TIMEOUT_MS: existingServer.WORKER_TIMEOUT_MS || '65000',
    MAX_UPLOAD_SIZE_MB: existingServer.MAX_UPLOAD_SIZE_MB || '5',
    FILE_RETENTION_MINUTES: existingServer.FILE_RETENTION_MINUTES || '30',
    LOG_LEVEL: existingServer.LOG_LEVEL || 'info',
  };

  if (!serverEnv.JWT_ACCESS_SECRET || serverEnv.JWT_ACCESS_SECRET.length < 32) {
    serverEnv.JWT_ACCESS_SECRET = crypto.randomBytes(32).toString('hex');
    console.log('Generated new 32-byte JWT_ACCESS_SECRET.');
  }
  if (!serverEnv.JWT_REFRESH_SECRET || serverEnv.JWT_REFRESH_SECRET.length < 32) {
    serverEnv.JWT_REFRESH_SECRET = crypto.randomBytes(32).toString('hex');
    console.log('Generated new 32-byte JWT_REFRESH_SECRET.');
  }
  if (!serverEnv.WORKER_SHARED_SECRET || serverEnv.WORKER_SHARED_SECRET.length < 24) {
    serverEnv.WORKER_SHARED_SECRET = crypto.randomBytes(24).toString('hex');
    console.log('Generated new WORKER_SHARED_SECRET.');
  }

  const appUrlInput = await ask(`APP_URL (current: ${serverEnv.APP_URL}): `);
  if (appUrlInput) {
    if (!isValidUrl(appUrlInput)) throw new Error('APP_URL must be a valid http(s) URL.');
    serverEnv.APP_URL = appUrlInput;
    serverEnv.CLIENT_URL = appUrlInput;
  }

  const apiUrlInput = await ask(`API_URL (current: ${serverEnv.API_URL}): `);
  if (apiUrlInput) {
    if (!isValidUrl(apiUrlInput)) throw new Error('API_URL must be a valid http(s) URL.');
    serverEnv.API_URL = apiUrlInput;
  }

  serverEnv.MONGODB_URI = await promptSecretValue('MONGODB_URI', serverEnv.MONGODB_URI);
  if (
    serverEnv.MONGODB_URI &&
    !serverEnv.MONGODB_URI.startsWith('mongodb://') &&
    !serverEnv.MONGODB_URI.startsWith('mongodb+srv://')
  ) {
    throw new Error('MONGODB_URI must start with mongodb:// or mongodb+srv://');
  }

  serverEnv.GEMINI_API_KEY = await promptSecretValue('GEMINI_API_KEY', serverEnv.GEMINI_API_KEY);
  serverEnv.SMTP_HOST = await promptSecretValue('SMTP_HOST', serverEnv.SMTP_HOST);
  if (serverEnv.SMTP_HOST) {
    serverEnv.SMTP_USER = await promptSecretValue('SMTP_USER', serverEnv.SMTP_USER);
    serverEnv.SMTP_PASS = await promptSecretValue('SMTP_PASS', serverEnv.SMTP_PASS);
    serverEnv.SMTP_FROM = await promptSecretValue('SMTP_FROM', serverEnv.SMTP_FROM);
  }

  serverEnv.GOOGLE_CLIENT_ID = await promptSecretValue('GOOGLE_CLIENT_ID', serverEnv.GOOGLE_CLIENT_ID);
  if (serverEnv.GOOGLE_CLIENT_ID) {
    serverEnv.GOOGLE_CLIENT_SECRET = await promptSecretValue(
      'GOOGLE_CLIENT_SECRET',
      serverEnv.GOOGLE_CLIENT_SECRET
    );
    serverEnv.GOOGLE_CALLBACK_URL =
      (await ask(
        `GOOGLE_CALLBACK_URL (default: ${serverEnv.API_URL}/api/v1/auth/google/callback): `
      )) || `${serverEnv.API_URL}/api/v1/auth/google/callback`;
  }

  serverEnv.RAZORPAY_KEY_ID = await promptSecretValue(
    'RAZORPAY_KEY_ID (rzp_test_... for staging)',
    serverEnv.RAZORPAY_KEY_ID
  );
  if (serverEnv.RAZORPAY_KEY_ID) {
    serverEnv.RAZORPAY_KEY_SECRET = await promptSecretValue(
      'RAZORPAY_KEY_SECRET',
      serverEnv.RAZORPAY_KEY_SECRET
    );
    serverEnv.RAZORPAY_WEBHOOK_SECRET = await promptSecretValue(
      'RAZORPAY_WEBHOOK_SECRET',
      serverEnv.RAZORPAY_WEBHOOK_SECRET
    );
  }

  const clientEnv = {
    VITE_API_URL: existingClient.VITE_API_URL || `${serverEnv.API_URL}/api/v1`,
    VITE_APP_URL: existingClient.VITE_APP_URL || serverEnv.APP_URL,
    VITE_APP_NAME: existingClient.VITE_APP_NAME || 'ALP Tools',
    VITE_GOOGLE_CLIENT_ID: serverEnv.GOOGLE_CLIENT_ID || existingClient.VITE_GOOGLE_CLIENT_ID || '',
    VITE_RAZORPAY_KEY_ID: serverEnv.RAZORPAY_KEY_ID || existingClient.VITE_RAZORPAY_KEY_ID || '',
    VITE_ANALYTICS_ID: existingClient.VITE_ANALYTICS_ID || '',
  };

  const workerEnv = {
    WORKER_HOST: '127.0.0.1',
    WORKER_PORT: '8001',
    WORKER_MAX_FILE_MB: serverEnv.MAX_UPLOAD_SIZE_MB,
    WORKER_MAX_CONCURRENT_JOBS: '2',
    WORKER_MAX_QUEUED_JOBS: '2',
    WORKER_JOB_TIMEOUT_SEC: '55',
    WORKER_MAX_IMAGE_DIM: '3072',
    ENABLE_GS_COMPRESSION: 'false',
    WORKER_SHARED_SECRET: serverEnv.WORKER_SHARED_SECRET,
  };

  const rootEnv = {
    NODE_ENV: serverEnv.NODE_ENV,
    PORT: serverEnv.PORT,
    APP_URL: serverEnv.APP_URL,
    CLIENT_URL: serverEnv.CLIENT_URL,
    API_URL: serverEnv.API_URL,
    MONGODB_URI: serverEnv.MONGODB_URI,
    JWT_ACCESS_SECRET: serverEnv.JWT_ACCESS_SECRET,
    JWT_REFRESH_SECRET: serverEnv.JWT_REFRESH_SECRET,
    WORKER_SHARED_SECRET: serverEnv.WORKER_SHARED_SECRET,
    GEMINI_API_KEY: serverEnv.GEMINI_API_KEY,
    GEMINI_MODEL: serverEnv.GEMINI_MODEL,
    SMTP_HOST: serverEnv.SMTP_HOST,
    SMTP_PORT: serverEnv.SMTP_PORT,
    SMTP_USER: serverEnv.SMTP_USER,
    SMTP_PASS: serverEnv.SMTP_PASS,
    SMTP_FROM: serverEnv.SMTP_FROM,
    GOOGLE_CLIENT_ID: serverEnv.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: serverEnv.GOOGLE_CLIENT_SECRET,
    GOOGLE_CALLBACK_URL: serverEnv.GOOGLE_CALLBACK_URL,
    RAZORPAY_KEY_ID: serverEnv.RAZORPAY_KEY_ID,
    RAZORPAY_KEY_SECRET: serverEnv.RAZORPAY_KEY_SECRET,
    RAZORPAY_WEBHOOK_SECRET: serverEnv.RAZORPAY_WEBHOOK_SECRET,
    MAX_UPLOAD_SIZE_MB: serverEnv.MAX_UPLOAD_SIZE_MB,
  };

  writeEnvFile(SERVER_ENV_PATH, serverEnv);
  writeEnvFile(CLIENT_ENV_PATH, clientEnv);
  writeEnvFile(WORKER_ENV_PATH, workerEnv);
  writeEnvFile(ROOT_ENV_PATH, rootEnv);

  console.log('\nSaved .env, server/.env, client/.env, and workers/document-processor/.env safely.');
  console.log('Configuration Summary:');
  console.log('  MONGODB_URI:         ', maskPresence(serverEnv.MONGODB_URI));
  console.log('  JWT_ACCESS_SECRET:   ', maskPresence(serverEnv.JWT_ACCESS_SECRET));
  console.log('  JWT_REFRESH_SECRET:  ', maskPresence(serverEnv.JWT_REFRESH_SECRET));
  console.log('  WORKER_SHARED_SECRET:', maskPresence(serverEnv.WORKER_SHARED_SECRET));
  console.log('  GEMINI_API_KEY:      ', maskPresence(serverEnv.GEMINI_API_KEY));
  console.log('  SMTP:                ', maskPresence(serverEnv.SMTP_HOST && serverEnv.SMTP_PASS));
  console.log('  GOOGLE_OAUTH:        ', maskPresence(serverEnv.GOOGLE_CLIENT_ID && serverEnv.GOOGLE_CLIENT_SECRET));
  console.log('  RAZORPAY:            ', maskPresence(serverEnv.RAZORPAY_KEY_ID && serverEnv.RAZORPAY_KEY_SECRET));
}

main()
  .catch((err) => {
    console.error('Setup failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => rl.close());
