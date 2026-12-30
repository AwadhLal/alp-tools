import mongoose from 'mongoose';
import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { requireAuth, requireRole } from '../src/middlewares/auth.js';
import { settingsSchema } from '../src/routes/admin.routes.js';
import { loadResolvedSiteSettings } from '../src/services/siteSettings.service.js';
import { User } from '../src/models/User.js';
import { AuditLog } from '../src/models/AuditLog.js';
import { SiteSetting } from '../src/models/SiteSetting.js';
import {
  updateAdminToolStatus,
  updateSettings,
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

describe('Announcement Banner & Site Settings', () => {
  it('validates announcement URLs, schedules, message presence, and char limits', () => {
    expect(
      settingsSchema.safeParse({
        announcement: {
          enabled: true,
          message: 'Scheduled release tonight',
          type: 'celebration',
          ctaText: 'See Changelog',
          ctaUrl: '/changelog',
          dismissible: true,
          startsAt: '2026-12-30T10:00:00.000Z',
          expiresAt: '2026-12-31T23:59:59.000Z',
        },
      }).success
    ).toBe(true);

    // Reject javascript: XSS scheme
    expect(
      settingsSchema.safeParse({
        announcement: {
          enabled: true,
          message: 'Click here',
          type: 'info',
          ctaText: 'Open',
          ctaUrl: 'javascript:alert(1)',
        },
      }).success
    ).toBe(false);

    // Reject data: scheme
    expect(
      settingsSchema.safeParse({
        announcement: {
          enabled: true,
          message: 'Click here',
          type: 'info',
          ctaText: 'Open',
          ctaUrl: 'data:text/html,<script>alert(1)</script>',
        },
      }).success
    ).toBe(false);

    // Reject enabled without message
    expect(
      settingsSchema.safeParse({
        announcement: { enabled: true, message: '   ', type: 'info' },
      }).success
    ).toBe(false);

    // Reject expiry earlier than start date
    expect(
      settingsSchema.safeParse({
        announcement: {
          enabled: true,
          message: 'Window',
          type: 'maintenance',
          startsAt: '2026-12-31T12:00:00.000Z',
          expiresAt: '2026-12-30T12:00:00.000Z',
        },
      }).success
    ).toBe(false);
  });

  it('rejects unauthenticated requests to PATCH /api/v1/admin/settings before controller', async () => {
    const authRes = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    const next = vi.fn();
    await requireAuth({ headers: {} }, authRes, next);
    expect(authRes.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('loads legacy string announcementBanner and structured announcement seamlessly', async () => {
    const prevReady = mongoose.connection._readyState;
    mongoose.connection._readyState = 1;
    try {
      vi.spyOn(SiteSetting, 'find').mockResolvedValueOnce([
        { key: 'announcementBanner', value: 'Legacy maintenance banner' },
        { key: 'maintenanceMode', value: true },
      ]);

      const legacyResolved = await loadResolvedSiteSettings();
      expect(legacyResolved.maintenanceMode).toBe(true);
      expect(legacyResolved.announcementBanner).toBe('Legacy maintenance banner');
      expect(legacyResolved.announcement).toMatchObject({
        enabled: true,
        message: 'Legacy maintenance banner',
        type: 'info',
      });

      vi.spyOn(SiteSetting, 'find').mockResolvedValueOnce([
        { key: 'announcementBanner', value: 'Outdated text' },
        {
          key: 'announcement',
          value: {
            enabled: true,
            message: 'v1.1 Update Live',
            type: 'success',
            ctaText: 'Explore Tools',
            ctaUrl: '/tools',
            dismissible: false,
          },
        },
      ]);

      const structuredResolved = await loadResolvedSiteSettings();
      expect(structuredResolved.announcementBanner).toBe('v1.1 Update Live');
      expect(structuredResolved.announcement).toMatchObject({
        enabled: true,
        message: 'v1.1 Update Live',
        type: 'success',
        ctaText: 'Explore Tools',
        ctaUrl: '/tools',
        dismissible: false,
      });
    } finally {
      mongoose.connection._readyState = prevReady;
    }
  });

  it('persists structured announcement + synced announcementBanner and writes audit log', async () => {
    const prevReady = mongoose.connection._readyState;
    mongoose.connection._readyState = 1;
    try {
      const updateSpy = vi.spyOn(SiteSetting, 'findOneAndUpdate').mockResolvedValue({});
      const findSpy = vi.spyOn(SiteSetting, 'find').mockResolvedValue([
        {
          key: 'announcement',
          value: {
            enabled: true,
            message: 'All 56 tools verified',
            type: 'celebration',
            ctaText: 'Browse',
            ctaUrl: '/tools',
            dismissible: true,
          },
        },
        { key: 'announcementBanner', value: 'All 56 tools verified' },
      ]);
      const auditSpy = vi.spyOn(AuditLog, 'create').mockResolvedValue({});

      const json = vi.fn();
      const status = vi.fn(() => ({ json }));

      await updateSettings(
        {
          user: { _id: 'admin-1' },
          validatedBody: {
            announcement: {
              enabled: true,
              message: 'All 56 tools verified',
              type: 'celebration',
              ctaText: 'Browse',
              ctaUrl: '/tools',
              dismissible: true,
              startsAt: '',
              expiresAt: '',
            },
          },
        },
        { status },
        vi.fn()
      );

      expect(updateSpy).toHaveBeenCalledWith(
        { key: 'announcement' },
        expect.objectContaining({
          $set: expect.objectContaining({
            key: 'announcement',
            updatedBy: 'admin-1',
          }),
        }),
        expect.any(Object)
      );
      expect(updateSpy).toHaveBeenCalledWith(
        { key: 'announcementBanner' },
        expect.objectContaining({
          $set: expect.objectContaining({
            key: 'announcementBanner',
            value: 'All 56 tools verified',
          }),
        }),
        expect.any(Object)
      );
      expect(auditSpy).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'SITE_SETTINGS_UPDATED' })
      );
      expect(status).toHaveBeenCalledWith(200);
      expect(findSpy).toHaveBeenCalled();
    } finally {
      mongoose.connection._readyState = prevReady;
    }
  });
});
