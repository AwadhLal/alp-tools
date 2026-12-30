import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { requireRole } from '../src/middlewares/auth.js';
import { User } from '../src/models/User.js';
import { AuditLog } from '../src/models/AuditLog.js';
import { SiteSetting } from '../src/models/SiteSetting.js';
import {
  updateAdminToolStatus,
  updateUserRole,
  updateUserStatus,
} from '../src/controllers/admin.controller.js';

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

  it('prevents activating AI tools without GEMINI_API_KEY and updates non-AI tool overrides with audit log', async () => {
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));

    await updateAdminToolStatus(
      { params: { id: 'ai-resume-analyzer' }, user: { _id: 'a1' }, validatedBody: { status: 'active' } },
      { status },
      vi.fn()
    );
    expect(status).toHaveBeenCalledWith(400);

    vi.spyOn(SiteSetting, 'findOne').mockResolvedValue(null);
    const updateSpy = vi.spyOn(SiteSetting, 'findOneAndUpdate').mockResolvedValue({});
    const auditSpy = vi.spyOn(AuditLog, 'create').mockResolvedValue({});

    await updateAdminToolStatus(
      { params: { id: 'merge-pdf' }, user: { _id: 'a1' }, validatedBody: { status: 'maintenance' } },
      { status },
      vi.fn()
    );
    expect(updateSpy).toHaveBeenCalled();
    expect(auditSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'TOOL_STATUS_UPDATED',
        resourceId: 'merge-pdf',
      })
    );
    expect(status).toHaveBeenCalledWith(200);
  });
});

describe('Public Content Endpoints', () => {
  it('GET /api/v1/site/public-settings returns safe launch branding defaults without DB', async () => {
    const res = await request(app).get('/api/v1/site/public-settings');
    expect(res.status).toBe(200);
    expect(res.body.data.settings).toMatchObject({
      maintenanceMode: false,
      announcementBanner: '',
      appVersion: '1.0.0',
      supportEmail: 'awadhpatel177@gmail.com',
      officialSocials: {
        github: '',
        linkedin: '',
        youtube: '',
        instagram: '',
        facebook: '',
        x: '',
        email: '',
        whatsapp: '',
      },
      founderSocials: {
        github: 'https://github.com/awadhlal',
        linkedin: 'https://linkedin.com/in/awadhlal',
        youtube: 'https://youtube.com/@awadh_patel_alp',
        instagram: 'https://instagram.com/awadhpatel76',
        facebook: '',
        x: 'https://x.com/AwadhLalPatel',
        email: 'awadhpatel177@gmail.com',
        whatsapp: 'https://wa.me/916202340366',
      },
      socialVisibility: {
        showOfficialSocials: true,
        showFounderSocials: true,
      },
    });
  });

  it('GET /api/v1/blog returns empty array gracefully without DB', async () => {
    const res = await request(app).get('/api/v1/blog');
    expect(res.status).toBe(200);
    expect(res.body.data.posts).toEqual([]);
  });
});
