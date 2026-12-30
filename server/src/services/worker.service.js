import { Blob } from 'node:buffer';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

function workerError(message, statusCode = 502, code = 'WORKER_ERROR') {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
}

export async function forwardToDocumentWorker({
  endpoint,
  fileBuffer,
  filename,
  mimeType,
  fields = {},
  jobId = crypto.randomUUID(),
  timeoutMs = env.WORKER_TIMEOUT_MS,
  externalSignal = null,
}) {
  if (!env.isWorkerConfigured) {
    throw workerError(
      'Document processing worker is not configured on this server.',
      503,
      'WORKER_NOT_CONFIGURED'
    );
  }

  const baseUrl = env.DOCUMENT_WORKER_URL.replace(/\/+$/, '');
  const buildForm = () => {
    const form = new globalThis.FormData();
    const safeName = String(filename || 'upload.bin').replace(/[^\w.-]/g, '_');
    form.append('file', new Blob([fileBuffer], { type: mimeType || 'application/octet-stream' }), safeName);
    form.append('job_id', jobId);
    for (const [k, v] of Object.entries(fields)) {
      if (v !== undefined && v !== null && v !== '') {
        form.append(k, String(v));
      }
    }
    return form;
  };

  let lastErr = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
      if (externalSignal.aborted) controller.abort();
      else externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }

    try {
      const res = await fetch(`${baseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'X-Worker-Secret': env.WORKER_SHARED_SECRET,
        },
        body: buildForm(),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if ((res.status === 502 || res.status === 503) && attempt === 0 && !externalSignal?.aborted) {
        await new Promise((r) => setTimeout(r, 2000));
        continue;
      }

      if (!res.ok) {
        let msg = `Worker error (${res.status})`;
        let code = 'WORKER_ERROR';
        try {
          const json = await res.json();
          msg = json?.error?.message || json?.detail || msg;
          code = json?.error?.code || code;
        } catch {
          // Ignore non-JSON error body
        }
        throw workerError(msg, res.status === 499 ? 499 : res.status >= 400 && res.status < 500 ? 400 : 502, code);
      }

      const arrayBuf = await res.arrayBuffer();
      return {
        buffer: Buffer.from(arrayBuf),
        contentType: res.headers.get('content-type') || 'application/octet-stream',
        jobId: res.headers.get('x-job-id') || jobId,
        originalSize: res.headers.get('x-original-size'),
        processedSize: res.headers.get('x-processed-size'),
        savedPercent: res.headers.get('x-saved-percent'),
        engine: res.headers.get('x-engine'),
        imageWidth: res.headers.get('x-image-width'),
        imageHeight: res.headers.get('x-image-height'),
      };
    } catch (err) {
      clearTimeout(timer);
      if (err.name === 'AbortError') {
        throw workerError('Processing cancelled or timed out.', 504, 'PROCESSING_TIMEOUT');
      }
      lastErr = err;
      if (!err.statusCode && attempt === 0 && !externalSignal?.aborted) {
        await new Promise((r) => setTimeout(r, 2000));
        continue;
      }
      if (err.statusCode) throw err;
      throw workerError('Isolated document worker is unreachable.', 503, 'WORKER_UNAVAILABLE');
    } finally {
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    }
  }
  throw lastErr || workerError('Isolated document worker is unreachable.', 503, 'WORKER_UNAVAILABLE');
}

export async function cancelWorkerJob(jobId) {
  if (!env.isWorkerConfigured || !jobId) return;
  const baseUrl = env.DOCUMENT_WORKER_URL.replace(/\/+$/, '');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);
  try {
    await fetch(`${baseUrl}/jobs/${encodeURIComponent(jobId)}/cancel`, {
      method: 'POST',
      headers: { 'X-Worker-Secret': env.WORKER_SHARED_SECRET },
      signal: controller.signal,
    });
  } catch {
    // Best-effort cancellation
  } finally {
    clearTimeout(timer);
  }
}

export async function pingDocumentWorkerHealth() {
  if (!env.isWorkerConfigured) {
    return { configured: false, healthy: false, engines: null };
  }
  const baseUrl = env.DOCUMENT_WORKER_URL.replace(/\/+$/, '');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(`${baseUrl}/health`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return { configured: true, healthy: false, engines: null };
    const data = await res.json();
    return {
      configured: true,
      healthy: data?.status === 'ok',
      engines: data?.engines || null,
      activeJobs: data?.activeJobs ?? 0,
      maxConcurrentJobs: data?.maxConcurrentJobs ?? 0,
    };
  } catch {
    clearTimeout(timer);
    return { configured: true, healthy: false, engines: null };
  }
}
