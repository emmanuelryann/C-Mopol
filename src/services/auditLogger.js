import AuditLog from '../models/auditLog.js';

const SENSITIVE_KEY_RE =
  /password|token|secret|authorization|cookie|apiKey|creditCard|cardNumber|cvv|pin|encryptedPassword/i;

const redactSensitive = (value, depth = 0) => {
  if (depth > 4 || value === null || value === undefined) return value;
  if (typeof value !== 'object') return value;

  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => redactSensitive(item, depth + 1));
  }

  const clean = {};
  for (const [k, v] of Object.entries(value)) {
    if (SENSITIVE_KEY_RE.test(k)) {
      clean[k] = '[REDACTED]';
    } else {
      clean[k] = redactSensitive(v, depth + 1);
    }
  }
  return clean;
};

const extractIp = (req) =>
  req?.ip ||
  req?.headers?.['x-forwarded-for']?.toString().split(',')[0]?.trim() ||
  req?.connection?.remoteAddress ||
  'Unknown';

/**
 * Persists a security/audit event without ever logging passwords, tokens, or secrets,
 * and emits structured JSON logs for external/PM2 log collection.
 */
export const logAuditEvent = async ({
  category,
  action,
  status = 'success',
  req = null,
  actor = null,
  actorEmail = null,
  targetId = null,
  metadata = {},
}) => {
  try {
    const resolvedActor = actor || req?.user?._id || null;
    const resolvedEmail = actorEmail || req?.user?.email || null;
    const ipAddress = extractIp(req);
    const sanitizedMeta = redactSensitive(metadata || {});

    const payload = {
      category,
      action,
      status,
      actor: resolvedActor,
      actorEmail: resolvedEmail,
      targetId: targetId ? String(targetId) : null,
      method: req?.method || null,
      path: req?.originalUrl ? String(req.originalUrl).split('?')[0] : null,
      ipAddress,
      metadata: sanitizedMeta,
    };

    if (status === 'failure' || status === 'warning' || category === 'admin' || category === 'security') {
      const logLine = JSON.stringify({
        ts: new Date().toISOString(),
        category,
        action,
        status,
        actorEmail: resolvedEmail,
        ipAddress,
        path: payload.path,
        metadata: sanitizedMeta,
      });
      if (status === 'failure') {
        console.warn(`[AUDIT:${category.toUpperCase()}] ${logLine}`);
      } else {
        console.info(`[AUDIT:${category.toUpperCase()}] ${logLine}`);
      }
    }

    if (AuditLog.db?.readyState === 1) {
      await AuditLog.create(payload);
    }
  } catch (err) {
    // Logging must never break application flow
    console.error('[AUDIT_WRITE_ERROR]', err.message);
  }
};

export default { logAuditEvent };
