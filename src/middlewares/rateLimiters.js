import rateLimit from 'express-rate-limit';

const buildLimiter = ({ windowMs, max, message, skipSuccessfulRequests = false, skip }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests,
    ...(skip && { skip }),
    message: {
      success: false,
      message,
    },
  });

const isProd = () => process.env.NODE_ENV === 'production';

// Broad API limiter (protects against scraping/DDoS bursts; skips health checks & Paystack webhooks)
export const apiGlobalLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isProd() ? 300 : 2000,
  message: 'Too many requests from this IP. Please slow down and try again shortly.',
  skip: (req) => {
    const url = req.originalUrl || '';
    return url.startsWith('/api/v1/health') || url.startsWith('/api/v1/payments/webhook');
  },
});

// Login brute-force protection (successful logins do not count toward lockout)
export const authLoginLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: isProd() ? 10 : 50,
  skipSuccessfulRequests: true,
  message: 'Too many failed login attempts. Please wait 15 minutes before trying again.',
});

// Registration / Forgot-Password / Resend email bombing guard
export const authEmailActionLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: isProd() ? 8 : 50,
  message: 'Too many email requests. Please wait a few minutes before trying again.',
});

// 6-character email verification brute-force protection
export const authVerifyOtpLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: isProd() ? 12 : 60,
  message: 'Too many verification attempts. Please wait 15 minutes before trying again.',
});

// Password reset token guessing protection
export const authResetPasswordLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: isProd() ? 10 : 50,
  message: 'Too many password reset attempts. Please wait 15 minutes before trying again.',
});

// Checkout order-creation limiter (prevents cart/inventory exhaustion attacks)
export const checkoutLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: isProd() ? 15 : 100,
  message: 'Too many checkout attempts. Please wait a few minutes before placing another order.',
});

// Payment session initialization limiter
export const paymentInitLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: isProd() ? 20 : 100,
  message: 'Too many payment requests. Please wait a moment before trying again.',
});
