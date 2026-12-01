import jwt from 'jsonwebtoken';
import User from '../models/user.js';
import Session from '../models/session.js';

/**
 * authenticate — verifies the access token from the cookie,
 * validates the associated session is still active,
 * and attaches the user to req.user.
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token =
      req.cookies?.accessToken ||
      (authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : null);

    if (!token) {
      const error = new Error('Not authenticated. Please log in.');
      error.statusCode = 401;
      return next(error);
    }

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    // Fetch user and validate session in parallel for performance
    const [user, session] = await Promise.all([
      User.findById(decoded.id),
      decoded.sid ? Session.findById(decoded.sid) : Promise.resolve(null),
    ]);

    if (!user) {
      const error = new Error('User no longer exists.');
      error.statusCode = 401;
      return next(error);
    }

    if (user.status !== 'active') {
      const error = new Error('Your account has been suspended or deleted.');
      error.statusCode = 403;
      return next(error);
    }

    // Validate session is still active (immediate revocation on password change, logout, etc.)
    if (decoded.sid) {
      if (!session || session.user.toString() !== user._id.toString()) {
        const error = new Error(
          'Session has been revoked. Please log in again.',
        );
        error.statusCode = 401;
        return next(error);
      }
      req.sessionId = session._id.toString();
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      const error = new Error('Access token expired. Please refresh.');
      error.statusCode = 401;
      return next(error);
    }
    if (err.name === 'JsonWebTokenError') {
      const error = new Error('Invalid token.');
      error.statusCode = 401;
      return next(error);
    }
    next(err);
  }
};

/**
 * authorize — restricts access to specific roles.
 * Must be used after authenticate.
 *
 * Usage: authorize('admin') or authorize('admin', 'customer')
 */
const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    const error = new Error('Not authenticated.');
    error.statusCode = 401;
    return next(error);
  }

  // Grant all admin permissions uniformly to both 'admin' and 'super_admin'
  const effectiveRoles = roles.includes('admin')
    ? [...new Set([...roles, 'super_admin'])]
    : roles;

  if (!effectiveRoles.includes(req.user.role)) {
    const error = new Error(
      'You do not have permission to perform this action.',
    );
    error.statusCode = 403;
    return next(error);
  }

  next();
};

const isAdminRole = (user) => Boolean(user && ['admin', 'super_admin'].includes(user.role));

export { authenticate, authorize, isAdminRole };
