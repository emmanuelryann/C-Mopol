import { logAuditEvent } from '../services/auditLogger.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const getAllowedOrigins = () =>
  (process.env.CORS_ORIGIN || 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

const extractOriginFromHeader = (headerValue) => {
  if (!headerValue || typeof headerValue !== 'string') return '';
  try {
    return new URL(headerValue).origin.replace(/\/+$/, '');
  } catch {
    return headerValue.trim().replace(/\/+$/, '');
  }
};

/**
 * Verifies Origin/Referer on cookie-authenticated state-changing requests (`POST`, `PATCH`, `PUT`, `DELETE`)
 * as defense-in-depth alongside `SameSite` cookies against CSRF attacks.
 */
export const csrfOriginGuard = (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  // Paystack webhook uses cryptographic HMAC-SHA512 verification rather than browser cookies
  if (req.originalUrl?.startsWith('/api/v1/payments/webhook')) {
    return next();
  }

  const hasAuthCookie = Boolean(req.cookies?.accessToken || req.cookies?.refreshToken);
  if (!hasAuthCookie) {
    return next();
  }

  const rawOrigin = req.headers.origin || req.headers.referer;
  const requestOrigin = extractOriginFromHeader(rawOrigin);
  const allowedOrigins = getAllowedOrigins();

  // In production, browsers always send Origin (or Referer) on state-changing requests.
  if (!requestOrigin) {
    if (process.env.NODE_ENV === 'production') {
      logAuditEvent({
        category: 'security',
        action: 'CSRF_MISSING_ORIGIN',
        status: 'failure',
        req,
        metadata: { reason: 'Missing Origin/Referer header on cookie-authenticated request' },
      });
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Invalid request origin.',
      });
    }
    return next();
  }

  if (!allowedOrigins.includes(requestOrigin)) {
    logAuditEvent({
      category: 'security',
      action: 'CSRF_ORIGIN_BLOCKED',
      status: 'failure',
      req,
      metadata: { requestOrigin },
    });
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Cross-site request origin blocked.',
    });
  }

  return next();
};

export default csrfOriginGuard;
