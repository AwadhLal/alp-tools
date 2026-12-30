import { AuditLog } from '../models/AuditLog.js';
import { logger } from '../config/logger.js';

export async function recordAuditLog({ actorId, action, resourceType, resourceId, safeMetadata = {} }) {
  try {
    await AuditLog.create({
      actorId,
      action,
      resourceType,
      resourceId: String(resourceId),
      safeMetadata,
    });
  } catch (err) {
    logger.error({ err, action, resourceType }, 'Failed to persist audit log');
  }
}
