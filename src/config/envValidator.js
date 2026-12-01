const PLACEHOLDER_PATTERNS = [
  'change_this',
  'your_access_token_secret',
  'your_refresh_token_secret',
  'your_resend_api_key',
  'your_cloudinary_',
  'dummy_paystack',
  'fallback',
];

const hasPlaceholder = (value = '') => {
  const lower = String(value).toLowerCase();
  return PLACEHOLDER_PATTERNS.some((pattern) => lower.includes(pattern));
};

const isLocalhostUrl = (value = '') => {
  const lower = String(value).toLowerCase();
  return lower.includes('localhost') || lower.includes('127.0.0.1');
};

/**
 * Validates critical environment variables at startup.
 * In production mode (`NODE_ENV === 'production'`), fails fast with a clear error
 * if secrets, origins, payment keys, or verified sender emails are still placeholders.
 */
export const validateEnvironment = () => {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const isProduction = nodeEnv === 'production';

  const requiredAlways = ['MONGODB_URI', 'ACCESS_TOKEN_SECRET', 'REFRESH_TOKEN_SECRET'];
  const missingAlways = requiredAlways.filter((key) => !process.env[key]?.trim());

  if (missingAlways.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missingAlways.join(', ')}`,
    );
  }

  const accessSecret = process.env.ACCESS_TOKEN_SECRET.trim();
  const refreshSecret = process.env.REFRESH_TOKEN_SECRET.trim();

  if (accessSecret === refreshSecret) {
    throw new Error(
      'SECURITY ERROR: ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET must be distinct values.',
    );
  }

  if (!isProduction) {
    if (accessSecret.length < 32 || refreshSecret.length < 32 || hasPlaceholder(accessSecret) || hasPlaceholder(refreshSecret)) {
      console.warn(
        '⚠️  JWT secrets in .env look weak or default. Replace them with 32+ char random secrets before deploying.',
      );
    }
    return { isProduction: false };
  }

  // Strict production-only assertions (Fail Fast)
  const errors = [];

  if (accessSecret.length < 32 || hasPlaceholder(accessSecret)) {
    errors.push('ACCESS_TOKEN_SECRET must be at least 32 random non-placeholder characters.');
  }
  if (refreshSecret.length < 32 || hasPlaceholder(refreshSecret)) {
    errors.push('REFRESH_TOKEN_SECRET must be at least 32 random non-placeholder characters.');
  }

  const corsOrigin = process.env.CORS_ORIGIN?.trim() || '';
  if (!corsOrigin || corsOrigin === '*' || isLocalhostUrl(corsOrigin)) {
    errors.push(
      'CORS_ORIGIN must be set to your production domain(s) (not localhost or *) in production.',
    );
  }

  const frontendUrl = process.env.FRONTEND_URL?.trim() || '';
  if (!frontendUrl || isLocalhostUrl(frontendUrl)) {
    errors.push(
      'FRONTEND_URL must be set to your live HTTPS storefront URL (not localhost) in production.',
    );
  }

  if (process.env.MOCK_PAYMENT === 'true') {
    errors.push('MOCK_PAYMENT must NOT be true in production.');
  }

  const paystackSecret = process.env.PAYSTACK_SECRET_KEY?.trim() || '';
  if (!paystackSecret || hasPlaceholder(paystackSecret) || !paystackSecret.startsWith('sk_live_')) {
    errors.push(
      'PAYSTACK_SECRET_KEY must be a valid Paystack secret key (sk_live_...) in production.',
    );
  }

  const resendKey = process.env.RESEND_API_KEY?.trim() || '';
  if (!resendKey || hasPlaceholder(resendKey) || !resendKey.startsWith('re_')) {
    errors.push('RESEND_API_KEY must be a valid Resend API key (re_...) in production.');
  }

  const emailFrom = process.env.EMAIL_FROM?.trim() || '';
  if (!emailFrom || emailFrom.toLowerCase().includes('onboarding@resend.dev')) {
    errors.push(
      'EMAIL_FROM must use your verified custom domain (not onboarding@resend.dev) in production.',
    );
  }

  const cloudinaryVars = [
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
  ];
  for (const key of cloudinaryVars) {
    const val = process.env[key]?.trim() || '';
    if (!val || hasPlaceholder(val)) {
      errors.push(`${key} must be configured with real credentials in production.`);
    }
  }

  if (errors.length > 0) {
    throw new Error(
      `Production environment validation failed:\n  - ${errors.join('\n  - ')}`,
    );
  }

  return { isProduction: true };
};

export default validateEnvironment;
