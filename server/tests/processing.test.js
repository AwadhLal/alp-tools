import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('Isolated Worker File Processing Routes Validation', () => {
  it('rejects missing file uploads cleanly', async () => {
    const res = await request(app).post('/api/v1/processing/pdf/compress').field('level', 'medium');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('FILE_REQUIRED');
  });

  it('rejects non-PDF magic bytes on PDF endpoints before calling worker', async () => {
    const res = await request(app)
      .post('/api/v1/processing/pdf/protect')
      .attach('file', Buffer.from('not a pdf payload'), 'fake.pdf')
      .field('password', 'SecretPass1');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_FILE_SIGNATURE');
  });

  it('rejects non-image magic bytes on background remover endpoint', async () => {
    const res = await request(app)
      .post('/api/v1/processing/image/remove-background')
      .attach('file', Buffer.from('plain text bytes'), 'fake.png');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_FILE_SIGNATURE');
  });

  it('fails closed with 503 WORKER_NOT_CONFIGURED when worker secret/url are unset', async () => {
    const res = await request(app)
      .post('/api/v1/processing/pdf/compress')
      .attach('file', Buffer.from('%PDF-1.4\n%%EOF'), 'valid.pdf')
      .field('level', 'medium');
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('WORKER_NOT_CONFIGURED');
  });
});
