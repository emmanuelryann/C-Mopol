const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const isUnsafeKey = (key) =>
  typeof key === 'string' &&
  (key.startsWith('$') || key.includes('.') || DANGEROUS_KEYS.has(key));

/**
 * Recursively strips MongoDB operators (`$...`, keys containing `.`) and
 * prototype pollution keys in-place without reassigning read-only Express 5 properties.
 */
const sanitizeInPlace = (value) => {
  if (!value || typeof value !== 'object') return;

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      sanitizeInPlace(value[i]);
    }
    return;
  }

  for (const key of Object.keys(value)) {
    if (isUnsafeKey(key)) {
      delete value[key];
    } else {
      sanitizeInPlace(value[key]);
    }
  }
};

/**
 * Express-5 compatible request sanitizer:
 * - Mutates `req.body` and `req.params` in-place to strip NoSQL operators.
 * - Inspects `req.query` (which is a getter in Express 5): rejects `$`-prefixed or
 *   prototype-pollution top-level keys with 400 and sanitizes nested query objects in-place.
 */
export const sanitizeRequest = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    sanitizeInPlace(req.body);
  }

  if (req.params && typeof req.params === 'object') {
    sanitizeInPlace(req.params);
  }

  if (req.query && typeof req.query === 'object') {
    for (const key of Object.keys(req.query)) {
      if (isUnsafeKey(key)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid query parameter.',
        });
      }
      sanitizeInPlace(req.query[key]);
    }
  }

  return next();
};

export default sanitizeRequest;
