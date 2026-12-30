import crypto from 'node:crypto';
import { z } from 'zod';
import { isDatabaseReady } from '../config/db.js';
import { env } from '../config/env.js';
import { ToolUsage } from '../models/ToolUsage.js';
import { cancelWorkerJob, forwardToDocumentWorker } from '../services/worker.service.js';
import { sendError } from '../utils/apiResponse.js';

const protectSchema = z.object({
  password: z.string().min(4, 'Password must be at least 4 characters').max(128),
});

const unlockSchema = z.object({
  password: z.string().min(1, 'Current PDF password is required').max(128),
});

const compressSchema = z.object({
  level: z.enum(['low', 'medium', 'high']).default('medium'),
});

const bgRemoveSchema = z.object({
  bgColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a #RRGGBB hex code')
    .optional()
    .or(z.literal('')),
});

function hasPdfMagicBytes(buf) {
  return Boolean(buf && buf.length >= 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-');
}

function hasImageMagicBytes(buf) {
  if (!buf || buf.length < 12) return false;
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng =
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a;
  const isWebp =
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP';
  return isJpeg || isPng || isWebp;
}

async function recordSafeProcessingUsage(req, toolId, status, durationMs, errorCode = null) {
  if (!isDatabaseReady()) return;
  try {
    await ToolUsage.create({
      userId: req.user?._id || null,
      toolId,
      eventId: crypto.randomUUID(),
      processingMode: 'server',
      status,
      durationMs,
      errorCode,
    });
  } catch {
    // Analytics persistence is non-fatal when DB is disconnected
  }
}

async function proxyWorkerOperation({ req, res, next, toolId, endpoint, validateMagic, fields }) {
  if (!req.file?.buffer) {
    return sendError(res, {
      statusCode: 400,
      message: 'A file upload is required.',
      code: 'FILE_REQUIRED',
    });
  }

  if (!validateMagic(req.file.buffer)) {
    return sendError(res, {
      statusCode: 400,
      message: 'Uploaded file signature does not match supported format.',
      code: 'INVALID_FILE_SIGNATURE',
    });
  }

  const jobId = crypto.randomUUID();
  const controller = new AbortController();
  let completed = false;

  const onResClose = () => {
    if (!completed && !res.writableFinished) {
      controller.abort();
      cancelWorkerJob(jobId);
    }
  };
  res.on('close', onResClose);

  const startedAt = Date.now();
  try {
    const result = await forwardToDocumentWorker({
      endpoint,
      fileBuffer: req.file.buffer,
      filename: req.file.originalname,
      mimeType: req.file.mimetype,
      fields,
      jobId,
      timeoutMs: env.WORKER_TIMEOUT_MS,
      externalSignal: controller.signal,
    });
    completed = true;
    res.off('close', onResClose);

    await recordSafeProcessingUsage(req, toolId, 'completed', Date.now() - startedAt);

    res.setHeader('Content-Type', result.contentType);
    if (result.originalSize) res.setHeader('X-Original-Size', result.originalSize);
    if (result.processedSize) res.setHeader('X-Processed-Size', result.processedSize);
    if (result.savedPercent) res.setHeader('X-Saved-Percent', result.savedPercent);
    if (result.engine) res.setHeader('X-Engine', result.engine);
    if (result.imageWidth) res.setHeader('X-Image-Width', result.imageWidth);
    if (result.imageHeight) res.setHeader('X-Image-Height', result.imageHeight);

    return res.status(200).send(result.buffer);
  } catch (err) {
    completed = true;
    res.off('close', onResClose);
    await recordSafeProcessingUsage(req, toolId, 'failed', Date.now() - startedAt, err.code || 'ERROR');
    return next(err);
  }
}

export async function compressPdf(req, res, next) {
  const parsed = compressSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, {
      statusCode: 400,
      message: 'Compression level must be low, medium, or high.',
      code: 'VALIDATION_ERROR',
    });
  }
  return proxyWorkerOperation({
    req,
    res,
    next,
    toolId: 'compress-pdf',
    endpoint: '/pdf/compress',
    validateMagic: hasPdfMagicBytes,
    fields: { level: parsed.data.level },
  });
}

export async function protectPdf(req, res, next) {
  const parsed = protectSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, {
      statusCode: 400,
      message: parsed.error.issues[0]?.message || 'Invalid PDF password.',
      code: 'VALIDATION_ERROR',
    });
  }
  return proxyWorkerOperation({
    req,
    res,
    next,
    toolId: 'protect-pdf',
    endpoint: '/pdf/protect',
    validateMagic: hasPdfMagicBytes,
    fields: { password: parsed.data.password },
  });
}

export async function unlockPdf(req, res, next) {
  const parsed = unlockSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, {
      statusCode: 400,
      message: parsed.error.issues[0]?.message || 'Current PDF password is required.',
      code: 'VALIDATION_ERROR',
    });
  }
  return proxyWorkerOperation({
    req,
    res,
    next,
    toolId: 'unlock-pdf',
    endpoint: '/pdf/unlock',
    validateMagic: hasPdfMagicBytes,
    fields: { password: parsed.data.password },
  });
}

export async function removeBackground(req, res, next) {
  const parsed = bgRemoveSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, {
      statusCode: 400,
      message: parsed.error.issues[0]?.message || 'Invalid background color.',
      code: 'VALIDATION_ERROR',
    });
  }
  return proxyWorkerOperation({
    req,
    res,
    next,
    toolId: 'background-remover',
    endpoint: '/image/remove-background',
    validateMagic: hasImageMagicBytes,
    fields: parsed.data.bgColor ? { bg_color: parsed.data.bgColor } : {},
  });
}
