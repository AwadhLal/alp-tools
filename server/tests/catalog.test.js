import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('Catalog endpoints', () => {
  it('GET /api/v1/categories returns all active categories', async () => {
    const res = await request(app).get('/api/v1/categories');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.categories).toHaveLength(7);
  });

  it('GET /api/v1/tools returns only active tools with pagination', async () => {
    const res = await request(app).get('/api/v1/tools');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.tools)).toBe(true);
    expect(res.body.data.pagination).toMatchObject({
      page: 1,
      limit: 24,
    });
  });

  it('GET /api/v1/tools validates query parameters', async () => {
    const res = await request(app).get('/api/v1/tools?page=0');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /api/v1/tools/:slug returns 404 for unavailable tools', async () => {
    const res = await request(app).get('/api/v1/tools/non-existent-tool');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('TOOL_NOT_FOUND');
  });
});
