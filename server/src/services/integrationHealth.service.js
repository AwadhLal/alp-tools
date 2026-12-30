import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { isDatabaseReady } from '../config/db.js';
import { verifySmtpConnection } from './email.service.js';
import { pingDocumentWorkerHealth } from './worker.service.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OCR_PUBLIC_DIR = path.resolve(__dirname, '../../../client/public/ocr');

function checkLocalOcrAssets() {
  try {
    const required = [
      path.join(OCR_PUBLIC_DIR, 'worker.min.js'),
      path.join(OCR_PUBLIC_DIR, 'lang-data', 'eng.traineddata.gz'),
      path.join(OCR_PUBLIC_DIR, 'lang-data', 'hin.traineddata.gz'),
    ];
    const present = required.every((p) => fs.existsSync(p));
    return present ? 'healthy' : 'degraded';
  } catch {
    return 'degraded';
  }
}

export async function collectIntegrationDiagnostics() {
  const [smtp, worker] = await Promise.all([
    verifySmtpConnection(),
    pingDocumentWorkerHealth(),
  ]);

  const dbStatus = !env.MONGODB_URI
    ? 'not_configured'
    : isDatabaseReady()
    ? 'healthy'
    : 'unavailable';

  const smtpStatus = !smtp.configured
    ? 'not_configured'
    : smtp.connected
    ? 'healthy'
    : 'unavailable';

  const documentWorkerStatus = !worker.configured
    ? 'not_configured'
    : worker.healthy
    ? 'healthy'
    : 'unavailable';

  const bgRemoverStatus = !worker.configured
    ? 'not_configured'
    : !worker.healthy
    ? 'unavailable'
    : worker.engines?.u2netpOnnx
    ? 'healthy'
    : 'degraded';

  const razorpayMode = env.RAZORPAY_KEY_ID.startsWith('rzp_live_')
    ? 'live'
    : env.RAZORPAY_KEY_ID.startsWith('rzp_test_')
    ? 'test'
    : env.isRazorpayConfigured
    ? 'custom'
    : 'none';

  const ocrAssetsStatus = checkLocalOcrAssets();

  return {
    subsystems: {
      database: dbStatus,
      smtp: smtpStatus,
      googleOAuth: env.isGoogleOAuthConfigured ? 'configured_unverified' : 'not_configured',
      gemini: env.isGeminiConfigured ? 'configured_unverified' : 'not_configured',
      razorpay: env.isRazorpayConfigured ? 'configured_unverified' : 'not_configured',
      documentWorker: documentWorkerStatus,
      backgroundRemover: bgRemoverStatus,
      ocrAssets: ocrAssetsStatus,
    },
    details: {
      smtp,
      workerEngines: worker.engines,
      razorpayMode,
      uptimeSeconds: Math.round(process.uptime()),
      nodeVersion: process.version,
    },
  };
}
