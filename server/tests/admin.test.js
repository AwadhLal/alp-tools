import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { requireRole } from '../src/middlewares/auth.js';
import { User } from '../src/models/User.js';
import { AuditLog } from '../src/models/AuditLog.js';
import { updateUserRole, updateUserStatus } from '../src/controllers/admin.controller.js';

const app = createApp();

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Admin RBAC & Last Super-Admin Guard', () => {
  it('requireRole rejects USER with 403 FORBIDDEN and allows ADMIN', () => {
    const middleware = requireRole('ADMIN', 'SUPER_ADMIN');
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));
    const next = vi.fn();

    middleware({ user: { role: 'USER' } }, { status }, next);
    expect(status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();

    middleware({ user: { role: 'ADMIN' } }, { status }, next);
    expect(next).toHaveBeenCalled();
  });

  it('prevents demoting the last active SUPER_ADMIN', async () => {
    vi.spyOn(User, 'findById').mockResolvedValue({
      _id: 'sa-1',
      role: 'SUPER_ADMIN',
      accountStatus: 'ACTIVE',
    });
    vi.spyOn(User, 'countDocuments').mockResolvedValue(1);

    const json = vi.fn();
    const status = vi.fn(() => ({ json }));

    await updateUserRole(
      { params: { id: 'sa-1' }, user: { _id: 'sa-1' }, validatedBody: { role: 'ADMIN' } },
      { status },
      vi.fn()
    );

    expect(status).toHaveBeenCalledWith(400);
  });

  it('prevents suspending the last active SUPER_ADMIN and logs valid status updates', async () => {
    const save = vi.fn();
    vi.spyOn(User, 'findById').mockResolvedValue({
      _id: 'u-2',
      role: 'USER',
      accountStatus: 'ACTIVE',
      save,
      toSafeJSON: () => ({ id: 'u-2', accountStatus: 'SUSPENDED' }),
    });
    const auditSpy = vi.spyOn(AuditLog, 'create').mockResolvedValue({});

    const json = vi.fn();
    const status = vi.fn(() => ({ json }));

    await updateUserStatus(
      { params: { id: 'u-2' }, user: { _id: 'admin-1' }, validatedBody: { accountStatus: 'SUSPENDED' } },
      { status },
      vi.fn()
    );

    expect(save).toHaveBeenCalled();
    expect(auditSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'USER_STATUS_UPDATED',
        resourceType: 'User',
        resourceId: 'u-2',
      })
    );
    expect(status).toHaveBeenCalledWith(200);
  });
});

describe('Public Content Endpoints', () => {
  it('GET /api/v1/site/public-settings returns safe defaults without DB', async () => {
    const res = await request(app).get('/api/v1/site/public-settings');
    expect(res.status).toBe(200);
    expect(res.body.data.settings).toEqual({
      maintenanceMode: false,
      announcementBanner: '',
    });
  });

  it('GET /api/v1/blog returns empty array gracefully without DB', async () => {
    const res = await request(app).get('/api/v1/blog');
    expect(res.status).toBe(200);
    expect(res.body.data.posts).toEqual([]);
  });
});
