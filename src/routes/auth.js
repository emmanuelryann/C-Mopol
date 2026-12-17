import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import mongoose from 'mongoose';
import User from '../models/user.js';
import Session from '../models/session.js';
import Cart from '../models/cart.js';
import Favorite from '../models/favorite.js';
import Address from '../models/address.js';
import PendingRegistration, {
  encryptPassword,
  decryptPassword,
} from '../models/pendingRegistration.js';
import { authenticate } from '../middlewares/auth.js';
import {
  authLoginLimiter,
  authEmailActionLimiter,
  authVerifyOtpLimiter,
  authResetPasswordLimiter,
} from '../middlewares/rateLimiters.js';
import emailService from '../services/emailService.js';
import { logAuditEvent } from '../services/auditLogger.js';
import {
  validate,
  createUser,
  loginUser,
  googleAuthSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  updateProfileSchema,
  updatePreferencesSchema,
} from '../middlewares/validation.js';

const router = Router();
const MAX_SESSIONS = 2;
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const normalizePreferences = (prefs = {}) => {
  const notifications = prefs.notifications || {};
  const email = prefs.email || {};
  const unsubscribeAll = Boolean(email.unsubscribeAll);
  return {
    language: prefs.language || 'en-GH',
    notifications: {
      orderUpdates: notifications.orderUpdates !== undefined ? Boolean(notifications.orderUpdates) : true,
      priceDrops: notifications.priceDrops !== undefined ? Boolean(notifications.priceDrops) : true,
      flashDeals: Boolean(notifications.flashDeals),
    },
    email: {
      stockAlerts: unsubscribeAll ? false : (email.stockAlerts !== undefined ? Boolean(email.stockAlerts) : true),
      newsletter: unsubscribeAll ? false : Boolean(email.newsletter),
      unsubscribeAll,
    },
  };
};

// ── Token Helpers ───────────────────────────────────────────────

const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

const generateVerificationCode = () => {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(crypto.randomInt(0, chars.length));
  }
  return code;
};

const generateAccessToken = (userId, sessionId) => {
  return jwt.sign(
    { id: String(userId), sid: String(sessionId) },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: '15m' },
  );
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ id: String(userId) }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: '7d',
    jwtid: crypto.randomUUID(),
  });
};

const getBaseCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  const requestedSameSite = (process.env.COOKIE_SAME_SITE || 'strict').toLowerCase();
  const sameSite = ['strict', 'lax', 'none'].includes(requestedSameSite)
    ? requestedSameSite
    : 'strict';

  return {
    httpOnly: true,
    secure: isProduction || sameSite === 'none',
    sameSite,
    path: '/',
  };
};

const setCookies = (res, accessToken, refreshToken) => {
  const baseOptions = getBaseCookieOptions();

  res.cookie('accessToken', accessToken, {
    ...baseOptions,
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  res.cookie('refreshToken', refreshToken, {
    ...baseOptions,
    maxAge: SESSION_DURATION_MS, // 7 days
  });
};

const clearAuthCookies = (res) => {
  const baseOptions = getBaseCookieOptions();
  res.clearCookie('accessToken', baseOptions);
  res.clearCookie('refreshToken', baseOptions);
};

// ── Session Helpers ─────────────────────────────────────────────

/**
 * Compute a device fingerprint.
 * 1. Honors explicit client device ID if provided (header `x-device-id` or body `deviceId`).
 * 2. Otherwise derives fingerprint from client IP + OS/Platform signature extracted from User-Agent.
 *    On the same device, different browsers (Chrome, Firefox, Safari) and tabs share the same (IP + OS/Platform),
 *    ensuring they resolve to the same deviceId.
 */
const computeDeviceId = (req) => {
  const explicitId = req.headers['x-device-id'] || req.body?.deviceId;
  if (explicitId && typeof explicitId === 'string' && explicitId.trim()) {
    return crypto.createHash('sha256').update(explicitId.trim()).digest('hex');
  }

  const ip = req.ip || req.connection?.remoteAddress || 'unknown-ip';
  const userAgent = req.headers['user-agent'] || 'unknown-agent';

  // Extract OS/Platform (content inside first parentheses, e.g. "Macintosh; Intel Mac OS X 10_15_7")
  const osMatch = userAgent.match(/\(([^)]+)\)/);
  const platform = osMatch ? osMatch[1].trim() : userAgent.trim();

  return crypto.createHash('sha256').update(`${ip}::${platform}`).digest('hex');
};

/**
 * Create a new session or replace an existing one for the same device.
 * Enforces:
 * - Exactly one session per user per device (logging in from a different browser/tab on the same device replaces and revokes the previous session).
 * - Maximum of 2 sessions in total across different devices.
 *
 * @param {ObjectId} userId
 * @param {string} refreshTokenHash  SHA-256 hash of the refresh token
 * @param {Request} req              Express request (for User-Agent, IP, headers)
 * @returns {Document}               The created Session document
 * @throws {Error}                   403 if user has reached the 2-session limit on other devices
 */
const createOrUpdateSession = async (userId, refreshTokenHash, req) => {
  const userAgent = req.headers['user-agent'] || 'Unknown';
  const deviceId = computeDeviceId(req);
  const ipAddress = req.ip || req.connection?.remoteAddress || 'Unknown';
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  // Remove existing session for this device so a new session ID is generated,
  // immediately revoking any previous browser/tab session on this same device.
  await Session.deleteMany({ user: userId, deviceId });

  // Enforce maximum sessions across different devices (at most MAX_SESSIONS = 2)
  const sessionCount = await Session.countDocuments({ user: userId });
  if (sessionCount >= MAX_SESSIONS) {
    const error = new Error(
      `Maximum active sessions reached (${MAX_SESSIONS}). Please log out from another device first.`,
    );
    error.statusCode = 403;
    throw error;
  }

  // Create new session for this device
  const session = await Session.create({
    user: userId,
    refreshTokenHash,
    deviceId,
    userAgent,
    ipAddress,
    lastActiveAt: new Date(),
    expiresAt,
  });

  return session;
};

// ── Routes ──────────────────────────────────────────────────────

// Register
router.post('/register', authEmailActionLimiter, validate(createUser), async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, phone } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    // 1. Check if user already exists in the permanent database
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      const error = new Error(
        'Unable to complete registration. If you already have an account, please log in.',
      );
      error.statusCode = 409;
      return next(error);
    }

    // 2. Remove any previous pending registration for this email
    await PendingRegistration.deleteMany({ email: normalizedEmail });

    // 3. Generate verification code & token
    const verificationCode = generateVerificationCode();
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // 4. Temporarily hold registration in PendingRegistration (with encrypted password and 15m TTL)
    // NO account is created in the User collection until verification is complete!
    await PendingRegistration.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      encryptedPassword: encryptPassword(password),
      phone: phone ? phone.trim() : null,
      verificationCodeHash: hashToken(verificationCode),
      verificationTokenHash: hashToken(verificationToken),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes TTL auto-purge
      lastResentAt: new Date(),
    });

    // 5. Dispatch verification email via Resend
    emailService
      .sendVerificationEmail({
        to: normalizedEmail,
        firstName: firstName.trim(),
        code: verificationCode,
        token: verificationToken,
      })
      .catch((err) => console.error('Verification email dispatch error:', err.message));

    if (process.env.NODE_ENV === 'development') {
      console.log(`\n📨 [DEV ONLY] Verification code for ${normalizedEmail}: ${verificationCode}\n`);
    }

    // 6. Return response to frontend. No session or permanent user created yet!
    res.status(200).json({
      success: true,
      message: 'Verification code sent to your email. Please verify your email to complete registration.',
      data: {
        email: normalizedEmail,
        pending: true,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Login (with per-account progressive lockout & failed-attempt audit logging)
router.post('/login', authLoginLimiter, validate(loginUser), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select(
      '+password +failedLoginAttempts +lockUntil',
    );
    if (!user) {
      // Check if user has an unverified pending registration
      const pending = await PendingRegistration.findOne({ email: normalizedEmail });
      if (pending) {
        const error = new Error(
          'Please complete your email verification before logging in. A verification code was sent to your email.',
        );
        error.statusCode = 403;
        return next(error);
      }

      logAuditEvent({
        category: 'auth',
        action: 'LOGIN_FAILED',
        status: 'failure',
        req,
        actorEmail: normalizedEmail,
        metadata: { reason: 'unknown_account' },
      });

      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      return next(error);
    }

    // Check active temporary account lockout before password check
    if (user.lockUntil && user.lockUntil > new Date()) {
      const remainingMinutes = Math.max(
        1,
        Math.ceil((user.lockUntil.getTime() - Date.now()) / (60 * 1000)),
      );
      logAuditEvent({
        category: 'security',
        action: 'LOGIN_BLOCKED_LOCKED_ACCOUNT',
        status: 'failure',
        req,
        actor: user._id,
        actorEmail: user.email,
        metadata: { remainingMinutes },
      });

      const error = new Error(
        `Too many failed login attempts. This account is temporarily locked. Please try again in ${remainingMinutes} minute${remainingMinutes === 1 ? '' : 's'}.`,
      );
      error.statusCode = 429;
      return next(error);
    }

    // Verify password before checking status to prevent account enumeration
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      const ATTEMPTS_PER_LOCK = 5;
      const MAX_LOCKS_BEFORE_SUSPEND = 3; // 5 * 3 = 15 failed attempts total
      const nextAttempts = (user.failedLoginAttempts || 0) + 1;
      const updateFields = { failedLoginAttempts: nextAttempts };
      let lockedNow = false;
      let suspendedNow = false;
      let lockDurationHours = 0;

      if (nextAttempts >= ATTEMPTS_PER_LOCK * MAX_LOCKS_BEFORE_SUSPEND) {
        updateFields.status = 'suspended';
        updateFields.lockUntil = null;
        suspendedNow = true;
      } else if (nextAttempts === ATTEMPTS_PER_LOCK * 2) {
        lockDurationHours = 3; // 1h + 2h = 3h on 2nd lock
        updateFields.lockUntil = new Date(Date.now() + 3 * 60 * 60 * 1000);
        lockedNow = true;
      } else if (nextAttempts === ATTEMPTS_PER_LOCK) {
        lockDurationHours = 1; // 1h on 1st lock
        updateFields.lockUntil = new Date(Date.now() + 1 * 60 * 60 * 1000);
        lockedNow = true;
      }

      await User.updateOne({ _id: user._id }, { $set: updateFields });

      if (suspendedNow) {
        await Session.deleteMany({ user: user._id });
      }

      logAuditEvent({
        category: suspendedNow || lockedNow ? 'security' : 'auth',
        action: suspendedNow
          ? 'ACCOUNT_SUSPENDED_FAILED_LOGINS'
          : lockedNow
            ? 'ACCOUNT_LOCKED'
            : 'LOGIN_FAILED',
        status: 'failure',
        req,
        actor: user._id,
        actorEmail: user.email,
        metadata: {
          reason: 'invalid_password',
          failedAttempts: nextAttempts,
          ...(lockedNow && { lockDurationHours }),
        },
      });

      if (suspendedNow) {
        const error = new Error(
          'Your account has been permanently suspended due to repeated failed login attempts. Please contact support for help.',
        );
        error.statusCode = 403;
        return next(error);
      }

      if (lockedNow) {
        const error = new Error(
          `Too many failed login attempts. Your account has been locked for ${lockDurationHours} hour${lockDurationHours === 1 ? '' : 's'}.`,
        );
        error.statusCode = 429;
        return next(error);
      }

      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      return next(error);
    }

    // Prevent admin / super_admin accounts from signing into the customer storefront
    const isAdminAccount = ['admin', 'super_admin'].includes(user.role);
    if (isAdminAccount && req.body.portal !== 'admin') {
      logAuditEvent({
        category: 'security',
        action: 'LOGIN_FAILED',
        status: 'failure',
        req,
        actor: user._id,
        actorEmail: user.email,
        metadata: { reason: 'admin_login_on_storefront_blocked' },
      });

      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      return next(error);
    }

    if (user.status !== 'active') {
      logAuditEvent({
        category: 'security',
        action: 'LOGIN_BLOCKED_INACTIVE',
        status: 'failure',
        req,
        actor: user._id,
        actorEmail: user.email,
        metadata: { userStatus: user.status },
      });

      const error = new Error('Your account has been suspended. Please contact support for assistance.');
      error.statusCode = 403;
      return next(error);
    }

    const refreshToken = generateRefreshToken(user._id);
    const session = await createOrUpdateSession(
      user._id,
      hashToken(refreshToken),
      req,
    );
    const accessToken = generateAccessToken(user._id, session._id);

    user.lastLogin = new Date();
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    setCookies(res, accessToken, refreshToken);

    if (['admin', 'super_admin'].includes(user.role)) {
      logAuditEvent({
        category: 'admin',
        action: 'ADMIN_LOGIN',
        status: 'success',
        req,
        actor: user._id,
        actorEmail: user.email,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        phone: user.phone,
        isEmailVerified: Boolean(user.isEmailVerified),
        preferences: normalizePreferences(user.preferences),
      },
    });
  } catch (err) {
    next(err);
  }
});

// Google OAuth Config (exposes public Google Client ID to frontend)
router.get('/google/config', (req, res) => {
  res.status(200).json({
    success: true,
    clientId: process.env.GOOGLE_CLIENT_ID?.trim() || '',
  });
});

// Google OAuth Sign-In / Sign-Up
router.post('/google', authLoginLimiter, validate(googleAuthSchema), async (req, res, next) => {
  try {
    const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!googleClientId) {
      const error = new Error(
        'Google Sign-In is not configured on the server yet. Please set GOOGLE_CLIENT_ID.',
      );
      error.statusCode = 503;
      return next(error);
    }

    const { accessToken: googleAccessToken, credential } = req.body;
    let googleProfile = null;

    if (credential) {
      const tokenRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
      );
      if (!tokenRes.ok) {
        const error = new Error('Invalid or expired Google credential.');
        error.statusCode = 401;
        return next(error);
      }
      const tokenData = await tokenRes.json();
      if (tokenData.aud !== googleClientId) {
        const error = new Error('Google credential audience mismatch.');
        error.statusCode = 401;
        return next(error);
      }
      googleProfile = {
        email: tokenData.email,
        emailVerified: tokenData.email_verified === 'true' || tokenData.email_verified === true,
        firstName: tokenData.given_name || tokenData.name?.split(' ')[0] || 'Customer',
        lastName: tokenData.family_name || tokenData.name?.split(' ').slice(1).join(' ') || 'User',
      };
    } else if (googleAccessToken) {
      const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${googleAccessToken}` },
      });
      if (!userInfoRes.ok) {
        const error = new Error('Invalid or expired Google access token.');
        error.statusCode = 401;
        return next(error);
      }
      const userInfo = await userInfoRes.json();
      googleProfile = {
        email: userInfo.email,
        emailVerified: Boolean(userInfo.email_verified),
        firstName: userInfo.given_name || userInfo.name?.split(' ')[0] || 'Customer',
        lastName: userInfo.family_name || userInfo.name?.split(' ').slice(1).join(' ') || 'User',
      };
    }

    if (!googleProfile?.email || !googleProfile.emailVerified) {
      const error = new Error('Your Google account email must be verified to sign in.');
      error.statusCode = 400;
      return next(error);
    }

    const normalizedEmail = googleProfile.email.trim().toLowerCase();
    let user = await User.findOne({ email: normalizedEmail });
    let isNewGoogleUser = false;

    if (user) {
      if (['admin', 'super_admin'].includes(user.role)) {
        const error = new Error('Administrator accounts must sign in through the Admin Portal.');
        error.statusCode = 403;
        return next(error);
      }

      if (user.status !== 'active') {
        const error = new Error('Your account has been suspended. Please contact support for assistance.');
        error.statusCode = 403;
        return next(error);
      }

      if (!user.isEmailVerified) {
        user.isEmailVerified = true;
      }
    } else {
      const randomPassword = crypto.randomBytes(32).toString('hex') + 'A1!';
      user = await User.create({
        firstName: googleProfile.firstName.trim(),
        lastName: googleProfile.lastName.trim() || 'User',
        email: normalizedEmail,
        password: randomPassword,
        role: 'customer',
        isEmailVerified: true,
        status: 'active',
      });
      await PendingRegistration.deleteMany({ email: normalizedEmail });
      isNewGoogleUser = true;
    }

    const refreshToken = generateRefreshToken(user._id);
    const session = await createOrUpdateSession(user._id, hashToken(refreshToken), req);
    const accessToken = generateAccessToken(user._id, session._id);

    user.lastLogin = new Date();
    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    await user.save();

    setCookies(res, accessToken, refreshToken);

    if (isNewGoogleUser) {
      emailService
        .sendWelcomeEmail({
          to: user.email,
          firstName: user.firstName,
        })
        .catch((err) => console.error('Google welcome email error:', err.message));
    }

    res.status(200).json({
      success: true,
      message: 'Signed in with Google successfully.',
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        phone: user.phone,
        isEmailVerified: Boolean(user.isEmailVerified),
        preferences: normalizePreferences(user.preferences),
      },
    });
  } catch (err) {
    next(err);
  }
});

// Logout
router.post('/logout', authenticate, async (req, res, next) => {
  try {
    // Delete the current session
    if (req.sessionId) {
      await Session.deleteOne({ _id: req.sessionId, user: req.user._id });
    } else {
      // Fallback: find session by refresh token hash
      const token = req.cookies?.refreshToken;
      if (token) {
        await Session.deleteOne({
          user: req.user._id,
          refreshTokenHash: hashToken(token),
        });
      }
    }

    clearAuthCookies(res);

    res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (err) {
    next(err);
  }
});

// Refresh Access Token
router.post('/refresh', async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;

    if (!token) {
      const error = new Error('No refresh token provided.');
      error.statusCode = 401;
      return next(error);
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    } catch {
      const error = new Error(
        'Invalid or expired refresh token. Please log in again.',
      );
      error.statusCode = 401;
      return next(error);
    }

    // Find the session associated with this refresh token
    const session = await Session.findOne({
      user: decoded.id,
      refreshTokenHash: hashToken(token),
    });

    if (!session) {
      const error = new Error(
        'Session not found or expired. Please log in again.',
      );
      error.statusCode = 401;
      return next(error);
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      await Session.deleteOne({ _id: session._id });
      const error = new Error('User no longer exists.');
      error.statusCode = 401;
      return next(error);
    }

    if (user.status !== 'active') {
      await Session.deleteMany({ user: user._id });
      const error = new Error('Your account has been suspended. Please contact support for assistance.');
      error.statusCode = 403;
      return next(error);
    }

    // Rotate tokens
    const newRefreshToken = generateRefreshToken(user._id);
    const newAccessToken = generateAccessToken(user._id, session._id);

    // Update session with rotated refresh token
    session.refreshTokenHash = hashToken(newRefreshToken);
    session.lastActiveAt = new Date();
    session.expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
    await session.save();

    setCookies(res, newAccessToken, newRefreshToken);

    res.status(200).json({
      success: true,
      message: 'Tokens refreshed successfully.',
      accessToken: newAccessToken,
    });
  } catch (err) {
    next(err);
  }
});

// Current User Profile
router.get('/me', authenticate, async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: 'User profile retrieved.',
      user: {
        _id: req.user._id,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        email: req.user.email,
        role: req.user.role,
        phone: req.user.phone,
        isEmailVerified: req.user.isEmailVerified,
        preferences: normalizePreferences(req.user.preferences),
        lastLogin: req.user.lastLogin,
        createdAt: req.user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Edit Profile Information (firstName, lastName, email, phone)
router.patch(
  '/profile',
  authenticate,
  validate(updateProfileSchema),
  async (req, res, next) => {
    try {
      if (req.user.role === 'admin') {
        const error = new Error('Regular admins cannot edit their own profile information. Please contact a super admin.');
        error.statusCode = 403;
        return next(error);
      }

      const { firstName, lastName, email, phone } = req.body;
      const updatePayload = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone ? phone.trim() : null,
      };

      let emailChanged = false;
      let verificationCode = null;
      let verificationToken = null;
      if (email) {
        const normalizedEmail = email.trim().toLowerCase();
        if (normalizedEmail !== req.user.email) {
          const existing = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: req.user._id },
          });
          if (existing) {
            const error = new Error('This email address is already in use by another account.');
            error.statusCode = 409;
            return next(error);
          }

          // Enforce 2-minute verification email rate limit cooldown
          const currentUser = await User.findById(req.user._id).select('+lastVerificationEmailSentAt');
          const timeSinceLast =
            Date.now() -
            (currentUser?.lastVerificationEmailSentAt
              ? currentUser.lastVerificationEmailSentAt.getTime()
              : 0);
          if (timeSinceLast < RESEND_COOLDOWN_MS) {
            const remainingSeconds = Math.ceil((RESEND_COOLDOWN_MS - timeSinceLast) / 1000);
            const error = new Error(
              'Please wait until the countdown is over before requesting a new verification email.',
            );
            error.statusCode = 429;
            error.remainingSeconds = remainingSeconds;
            return next(error);
          }

          verificationCode = generateVerificationCode();
          verificationToken = crypto.randomBytes(32).toString('hex');

          updatePayload.email = normalizedEmail;
          updatePayload.isEmailVerified = false;
          updatePayload.emailVerificationCode = hashToken(verificationCode);
          updatePayload.emailVerificationToken = hashToken(verificationToken);
          updatePayload.emailVerificationExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
          updatePayload.lastVerificationEmailSentAt = new Date();
          emailChanged = true;
        }
      }

      const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        updatePayload,
        { new: true, runValidators: true },
      );

      if (!updatedUser) {
        const error = new Error('User not found.');
        error.statusCode = 404;
        return next(error);
      }

      if (emailChanged && verificationCode) {
        await emailService.sendVerificationEmail({
          to: updatedUser.email,
          firstName: updatedUser.firstName,
          code: verificationCode,
          token: verificationToken,
        });

        if (process.env.NODE_ENV === 'development') {
          console.log(`\n📨 [DEV ONLY] Email-change verification code for ${updatedUser.email}: ${verificationCode}\n`);
        }
      }

      res.status(200).json({
        success: true,
        verificationSent: emailChanged,
        message: emailChanged
          ? 'Profile updated and a verification code has been sent to your new email address.'
          : 'Profile information updated successfully.',
        user: {
          _id: updatedUser._id,
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          email: updatedUser.email,
          role: updatedUser.role,
          phone: updatedUser.phone,
          isEmailVerified: Boolean(updatedUser.isEmailVerified),
          preferences: normalizePreferences(updatedUser.preferences),
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

// Delete Account (permanently erase user, related user data, revoke sessions & clear cookies)
router.delete('/account', authenticate, async (req, res, next) => {
  try {
    const userId = req.user._id;

    await Promise.all([
      Session.deleteMany({ user: userId }),
      Cart.deleteMany({ user: userId }),
      Favorite.deleteMany({ user: userId }),
      Address.deleteMany({ user: userId }),
    ]);

    await User.findByIdAndDelete(userId);

    clearAuthCookies(res);

    logAuditEvent({
      category: 'auth',
      action: 'ACCOUNT_DELETED',
      status: 'warning',
      req,
      actor: userId,
      actorEmail: req.user.email,
    });

    res.status(200).json({
      success: true,
      message: 'Your account has been permanently deleted.',
    });
  } catch (err) {
    next(err);
  }
});

// Get User Preferences
router.get('/preferences', authenticate, async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Preferences retrieved.',
      data: {
        preferences: normalizePreferences(req.user.preferences),
      },
    });
  } catch (err) {
    next(err);
  }
});

// Update User Preferences
router.patch(
  '/preferences',
  authenticate,
  validate(updatePreferencesSchema),
  async (req, res, next) => {
    try {
      const current = normalizePreferences(req.user.preferences);
      const { language, notifications, email } = req.body;

      const mergedNotifications = {
        ...current.notifications,
        ...(notifications || {}),
      };

      const mergedEmailRaw = {
        ...current.email,
        ...(email || {}),
      };

      const merged = normalizePreferences({
        language: language || current.language,
        notifications: mergedNotifications,
        email: mergedEmailRaw,
      });

      const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        { $set: { preferences: merged } },
        { new: true, runValidators: true },
      );

      res.status(200).json({
        success: true,
        message: 'Preferences saved successfully.',
        data: {
          preferences: normalizePreferences(updatedUser?.preferences || merged),
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

// ── Email Verification ──────────────────────────────────────────

// Verify Email (Code or Token)
router.post('/verify-email', authVerifyOtpLimiter, async (req, res, next) => {
  try {
    const { code, email, token } = req.body;

    const normalizedEmail = email ? email.trim().toLowerCase() : null;
    const hashedCode = code ? hashToken(code.trim().toUpperCase()) : null;
    const hashedToken = token ? hashToken(token.trim()) : null;

    if (!hashedToken && (!hashedCode || !normalizedEmail)) {
      const error = new Error('Please enter your verification code and email address.');
      error.statusCode = 400;
      return next(error);
    }

    // ── STEP 1: Check Pending Registration First ──
    let pending;
    if (hashedToken) {
      pending = await PendingRegistration.findOne({
        verificationTokenHash: hashedToken,
        expiresAt: { $gt: new Date() },
      });
    } else if (hashedCode && normalizedEmail) {
      pending = await PendingRegistration.findOne({
        email: normalizedEmail,
        verificationCodeHash: hashedCode,
        expiresAt: { $gt: new Date() },
      });
    }

    if (pending) {
      // Check if user already exists in permanent collection
      const existingUser = await User.findOne({ email: pending.email });
      if (existingUser) {
        await PendingRegistration.deleteMany({ email: pending.email });
        const error = new Error('An account with this email already exists. Please log in.');
        error.statusCode = 409;
        return next(error);
      }

      // Decrypt password
      const rawPassword = decryptPassword(pending.encryptedPassword);

      // CREATE THE USER IN DATABASE ONLY NOW UPON SUCCESSFUL EMAIL VERIFICATION
      await User.create({
        firstName: pending.firstName,
        lastName: pending.lastName,
        email: pending.email,
        password: rawPassword, // Will be hashed with bcrypt by userSchema.pre('save')
        phone: pending.phone || null,
        isEmailVerified: true,
      });

      // Remove the pending registration document
      await PendingRegistration.deleteMany({ email: pending.email });

      // Asynchronously dispatch welcome email
      emailService
        .sendWelcomeEmail({
          to: pending.email,
          firstName: pending.firstName,
        })
        .catch((err) => console.error('Welcome email dispatch error:', err.message));

      // Do NOT set cookies or create a session here: the user must log in manually with their credentials
      return res.status(200).json({
        success: true,
        message: 'Email address verified and account created successfully! Please log in to your account.',
        verified: true,
      });
    }

    // ── STEP 2: Check Existing User (for profile verification flow) ──
    let user;
    if (hashedToken) {
      user = await User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpires: { $gt: Date.now() },
      }).select('+emailVerificationCode +emailVerificationToken +emailVerificationExpires');
    } else if (hashedCode && normalizedEmail) {
      user = await User.findOne({
        email: normalizedEmail,
        emailVerificationCode: hashedCode,
        emailVerificationExpires: { $gt: Date.now() },
      }).select('+emailVerificationCode +emailVerificationToken +emailVerificationExpires');
    }

    if (!user) {
      const error = new Error('Verification code is invalid or has expired.');
      error.statusCode = 400;
      return next(error);
    }

    user.isEmailVerified = true;
    user.emailVerificationCode = undefined;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Email address verified successfully.',
      data: {
        isEmailVerified: true,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Link-based verification
router.get('/verify-email/:token', async (req, res, next) => {
  try {
    const rawToken = (req.params.token || '').trim();
    const cleanToken = decodeURIComponent(rawToken);
    const hashedToken = hashToken(cleanToken);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    // ── STEP 1: Check Pending Registration First ──
    const pending = await PendingRegistration.findOne({
      verificationTokenHash: hashedToken,
      expiresAt: { $gt: new Date() },
    });

    if (pending) {
      const rawPassword = decryptPassword(pending.encryptedPassword);

      // CREATE THE USER IN DATABASE ONLY NOW UPON SUCCESSFUL EMAIL VERIFICATION
      await User.create({
        firstName: pending.firstName,
        lastName: pending.lastName,
        email: pending.email,
        password: rawPassword,
        phone: pending.phone || null,
        isEmailVerified: true,
      });

      await PendingRegistration.deleteMany({ email: pending.email });

      emailService
        .sendWelcomeEmail({
          to: pending.email,
          firstName: pending.firstName,
        })
        .catch((err) => console.error('Welcome email dispatch error:', err.message));

      if (req.headers.accept?.includes('text/html')) {
        return res.redirect(`${frontendUrl}/login?verified=true`);
      }

      return res.status(200).json({
        success: true,
        message: 'Email address verified and account created successfully. Please log in.',
        verified: true,
      });
    }

    // ── STEP 2: Check Existing User ──
    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() },
    }).select('+emailVerificationCode +emailVerificationToken +emailVerificationExpires');

    if (!user) {
      if (req.headers.accept?.includes('text/html')) {
        return res.redirect(`${frontendUrl}/login?error=invalid_or_expired_verification_link`);
      }
      const error = new Error('This verification link is invalid or has expired.');
      error.statusCode = 400;
      return next(error);
    }

    user.isEmailVerified = true;
    user.emailVerificationCode = undefined;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    if (req.headers.accept?.includes('text/html')) {
      return res.redirect(`${frontendUrl}/dashboard?verified=true`);
    }

    res.status(200).json({
      success: true,
      message: 'Email address verified successfully.',
      data: { isEmailVerified: true },
    });
  } catch (err) {
    next(err);
  }
});

const RESEND_COOLDOWN_MS = 2 * 60 * 1000; // 2 minutes (120 seconds)

// Resend verification code
router.post('/resend-verification', authEmailActionLimiter, async (req, res, next) => {
  try {
    const email = req.body?.email || req.user?.email;

    if (!email) {
      const error = new Error('Email address is required.');
      error.statusCode = 400;
      return next(error);
    }

    const normalizedEmail = email.trim().toLowerCase();

    // ── STEP 1: Check Pending Registration ──
    const pending = await PendingRegistration.findOne({ email: normalizedEmail });
    if (pending) {
      // Enforce 2-minute cooldown
      const timeSinceLast = Date.now() - (pending.lastResentAt ? pending.lastResentAt.getTime() : 0);
      if (timeSinceLast < RESEND_COOLDOWN_MS) {
        const remainingSeconds = Math.ceil((RESEND_COOLDOWN_MS - timeSinceLast) / 1000);
        const error = new Error(
          'Please wait until the countdown is over before requesting a new verification email.',
        );
        error.statusCode = 429;
        error.remainingSeconds = remainingSeconds;
        return next(error);
      }

      const verificationCode = generateVerificationCode();
      const verificationToken = crypto.randomBytes(32).toString('hex');

      pending.verificationCodeHash = hashToken(verificationCode);
      pending.verificationTokenHash = hashToken(verificationToken);
      pending.lastResentAt = new Date();
      pending.expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      await pending.save();

      await emailService.sendVerificationEmail({
        to: pending.email,
        firstName: pending.firstName,
        code: verificationCode,
        token: verificationToken,
      });

      if (process.env.NODE_ENV === 'development') {
        console.log(`\n📨 [DEV ONLY] Resent verification code for ${pending.email}: ${verificationCode}\n`);
      }

      return res.status(200).json({
        success: true,
        message: 'Verification code resent successfully. Please check your inbox.',
      });
    }

    // ── STEP 2: Check Existing User ──
    const user = await User.findOne({ email: normalizedEmail }).select('+lastVerificationEmailSentAt');

    // Return generic message to prevent account discovery
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If an account or pending registration with that email exists, a new verification code has been sent.',
      });
    }

    if (user.isEmailVerified) {
      return res.status(200).json({
        success: true,
        message: 'Your email address is already verified.',
      });
    }

    // Enforce 2-minute cooldown
    const timeSinceLast = Date.now() - (user.lastVerificationEmailSentAt ? user.lastVerificationEmailSentAt.getTime() : 0);
    if (timeSinceLast < RESEND_COOLDOWN_MS) {
      const remainingSeconds = Math.ceil((RESEND_COOLDOWN_MS - timeSinceLast) / 1000);
      const error = new Error(
        'Please wait until the countdown is over before requesting a new verification email.',
      );
      error.statusCode = 429;
      error.remainingSeconds = remainingSeconds;
      return next(error);
    }

    const verificationCode = generateVerificationCode();
    const verificationToken = crypto.randomBytes(32).toString('hex');

    user.emailVerificationCode = hashToken(verificationCode);
    user.emailVerificationToken = hashToken(verificationToken);
    user.lastVerificationEmailSentAt = new Date();
    user.emailVerificationExpires = Date.now() + 10 * 60 * 1000;
    await user.save();

    await emailService.sendVerificationEmail({
      to: user.email,
      firstName: user.firstName,
      code: verificationCode,
      token: verificationToken,
    });

    if (process.env.NODE_ENV === 'development') {
      console.log(`\n📨 [DEV ONLY] Resent verification code for ${user.email}: ${verificationCode}\n`);
    }

    res.status(200).json({
      success: true,
      message: 'Verification code resent successfully. Please check your inbox.',
    });
  } catch (err) {
    next(err);
  }
});

// ── Session Management ──────────────────────────────────────────

// List active sessions for the current user
router.get('/sessions', authenticate, async (req, res, next) => {
  try {
    const sessions = await Session.find({ user: req.user._id })
      .select('userAgent ipAddress lastActiveAt createdAt')
      .sort({ lastActiveAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Active sessions retrieved.',
      sessions: sessions.map((s) => ({
        _id: s._id,
        userAgent: s.userAgent,
        ipAddress: s.ipAddress,
        lastActiveAt: s.lastActiveAt,
        createdAt: s.createdAt,
        isCurrent: s._id.toString() === req.sessionId?.toString(),
      })),
      count: sessions.length,
      maxSessions: MAX_SESSIONS,
    });
  } catch (err) {
    next(err);
  }
});

// Revoke a specific session (log out from another device)
router.delete('/sessions/:sessionId', authenticate, async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    if (!mongoose.isValidObjectId(sessionId)) {
      const error = new Error('Invalid session ID.');
      error.statusCode = 400;
      return next(error);
    }

    // Prevent revoking the current session (use /logout instead)
    if (sessionId === req.sessionId?.toString()) {
      const error = new Error(
        'Cannot revoke your current session. Use the logout endpoint instead.',
      );
      error.statusCode = 400;
      return next(error);
    }

    const session = await Session.findOneAndDelete({
      _id: sessionId,
      user: req.user._id,
    });

    if (!session) {
      const error = new Error('Session not found.');
      error.statusCode = 404;
      return next(error);
    }

    res.status(200).json({
      success: true,
      message: 'Session revoked successfully.',
    });
  } catch (err) {
    next(err);
  }
});

// ── Password Management ─────────────────────────────────────────

// Change Password (logged-in user)
router.post(
  '/change-password',
  authenticate,
  validate(changePasswordSchema),
  async (req, res, next) => {
    try {
      const { currentPassword, newPassword } = req.body;

      const user = await User.findById(req.user._id).select('+password');

      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        const error = new Error('Current password is incorrect.');
        error.statusCode = 400;
        return next(error);
      }

      if (currentPassword === newPassword) {
        const error = new Error(
          'New password cannot be the same as current password.',
        );
        error.statusCode = 400;
        return next(error);
      }

      user.password = newPassword;
      await user.save();

      // Clear ALL sessions across all devices (forces re-login everywhere)
      await Session.deleteMany({ user: user._id });

      clearAuthCookies(res);

      logAuditEvent({
        category: 'auth',
        action: 'PASSWORD_CHANGED',
        status: 'success',
        req,
        actor: user._id,
        actorEmail: user.email,
      });

      // Dispatch security notification email asynchronously
      emailService
        .sendPasswordChangedEmail({
          to: user.email,
          firstName: user.firstName,
        })
        .catch((err) => console.error('Password changed notification error:', err.message));

      res.status(200).json({
        success: true,
        message: 'Password changed successfully. Please log in again.',
      });
    } catch (err) {
      next(err);
    }
  },
);

// Forgot Password
router.post(
  '/forgot-password',
  authEmailActionLimiter,
  validate(forgotPasswordSchema),
  async (req, res, next) => {
    try {
      const { email } = req.body;
      const normalizedEmail = email ? email.trim().toLowerCase() : '';

      const user = await User.findOne({ email: normalizedEmail });

      if (user) {
        // Generate a random reset token
        const resetToken = crypto.randomBytes(32).toString('hex');

        // Hash it with SHA-256 and store on the user with a 10-minute expiry
        user.passwordResetToken = crypto
          .createHash('sha256')
          .update(resetToken)
          .digest('hex');
        user.passwordResetExpires = Date.now() + 10 * 60 * 1000;
        await user.save();

        // Dispatch password reset email via Resend
        const emailResult = await emailService.sendPasswordResetEmail({
          to: user.email,
          firstName: user.firstName,
          resetToken,
        });

        // Log in development for testing
        if (process.env.NODE_ENV === 'development') {
          const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
          console.log(
            `\n🔑 [DEV ONLY] Password reset link for ${normalizedEmail}:\n   ${resetUrl}\n`,
          );
          if (!emailResult || !emailResult.success) {
            console.warn(
              `⚠️  [DEV ONLY] Resend delivery note for ${normalizedEmail}: ${emailResult?.error?.message || 'Email delivery failed'}\n`,
            );
          }
        }
      } else {
        if (process.env.NODE_ENV === 'development') {
          console.warn(
            `\n⚠️  [DEV ONLY] Password reset requested for "${normalizedEmail}", but no user with this email exists in database "${mongoose.connection.name}".\n`,
          );
        }
      }

      // Return a generic 200 response to prevent account enumeration
      res.status(200).json({
        success: true,
        message:
          'If an account with that email exists, a password reset link has been sent.',
      });
    } catch (err) {
      next(err);
    }
  },
);

// Reset Password
router.post(
  '/reset-password/:token',
  authResetPasswordLimiter,
  validate(resetPasswordSchema),
  async (req, res, next) => {
    try {
      const rawToken = (req.params.token || '').trim();
      const cleanToken = decodeURIComponent(rawToken);
      const { password } = req.body;

      const hashedToken = crypto
        .createHash('sha256')
        .update(cleanToken)
        .digest('hex');

      const user = await User.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpires: { $gt: Date.now() },
      }).select('+password +passwordResetToken +passwordResetExpires');

      if (!user) {
        const error = new Error(
          'This password reset link is invalid or has expired. Please request a new password reset link.',
        );
        error.statusCode = 400;
        return next(error);
      }

      // Prevent setting password to the current password
      if (user.password) {
        const isSamePassword = await bcrypt.compare(password, user.password);
        if (isSamePassword) {
          const error = new Error('New password cannot be the same as your current password.');
          error.statusCode = 400;
          return next(error);
        }
      }

      user.password = password;
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      user.failedLoginAttempts = 0;
      user.lockUntil = null;
      await user.save();

      // Clear ALL sessions across all devices (forces re-login everywhere)
      await Session.deleteMany({ user: user._id });

      clearAuthCookies(res);

      logAuditEvent({
        category: 'auth',
        action: 'PASSWORD_RESET',
        status: 'success',
        req,
        actor: user._id,
        actorEmail: user.email,
      });

      // Dispatch security notification email asynchronously
      emailService
        .sendPasswordChangedEmail({
          to: user.email,
          firstName: user.firstName,
        })
        .catch((err) => console.error('Password changed notification error:', err.message));

      res.status(200).json({
        success: true,
        role: user.role,
        message:
          'Password reset successful. Please log in with your new password.',
      });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
