import { isAdminRole } from './auth.js';
import { logAuditEvent } from '../services/auditLogger.js';

const MUTATION_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

const ADMIN_PATH_PATTERNS = [
  /^\/api\/v1\/admin\b/,
  /^\/api\/v1\/upload\b/,
  /^\/api\/v1\/products\b/,
  /^\/api\/v1\/categories\b/,
  /^\/api\/v1\/orders\/(?:admin\/)?[^/]+\/status\b/,
  /^\/api\/v1\/payments\/[^/]+\/status\b/,
];

/**
 * Automatically records successful administrator mutations (create, update, delete, status changes)
 * without logging sensitive payload fields.
 */
export const adminAuditMiddleware = (req, res, next) => {
  if (!MUTATION_METHODS.has(req.method)) {
    return next();
  }

  const cleanPath = (req.originalUrl || '').split('?')[0];
  const isAdminEndpoint = ADMIN_PATH_PATTERNS.some((re) => re.test(cleanPath));
  if (!isAdminEndpoint) {
    return next();
  }

  res.on('finish', () => {
    if (!isAdminRole(req.user)) return;

    const status = res.statusCode >= 400 ? 'failure' : 'success';
    logAuditEvent({
      category: 'admin',
      action: `ADMIN_${req.method}`,
      status,
      req,
      targetId: req.params?.id || req.params?.productId || null,
      metadata: {
        statusCode: res.statusCode,
        bodyKeys: req.body && typeof req.body === 'object' ? Object.keys(req.body) : [],
      },
    });
  });

  return next();
};

export default adminAuditMiddleware;
