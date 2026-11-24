import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary.js';

// ── Allowed MIME types ──────────────────────────────────────────
const ALLOWED_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB per file
const MAX_FILES = 6; // Maximum images per upload request

// ── Cloudinary Storage Configuration ────────────────────────────
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    // Determine subfolder: product images default to 'products'
    const folder = req.uploadFolder || 'cmopol/products';

    return {
      folder,
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'avif'],
      transformation: [
        {
          width: 800,
          height: 800,
          crop: 'limit', // Keeps aspect ratio, never upscales, caps at 800×800
          quality: 'auto:good',
          fetch_format: 'auto', // Serves WebP/AVIF when browser supports it
        },
      ],
    };
  },
});

// ── Multer File Filter ──────────────────────────────────────────
const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const error = new Error(
      `Unsupported file type: ${file.mimetype}. Allowed: JPEG, PNG, WebP, AVIF.`,
    );
    error.statusCode = 400;
    cb(error, false);
  }
};

// ── Multer Upload Instances ─────────────────────────────────────

/**
 * Upload multiple product images (up to MAX_FILES).
 * Field name: "images"
 * Usage: uploadProductImages middleware in route handler.
 */
export const uploadProductImages = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES,
  },
}).array('images', MAX_FILES);

/**
 * Upload a single image.
 * Field name: "image"
 * Usage: uploadSingleImage middleware in route handler.
 */
export const uploadSingleImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },
}).single('image');

/**
 * Delete an image from Cloudinary by its public_id.
 * Extracts public_id from a full Cloudinary URL automatically.
 */
export const deleteCloudinaryImage = async (imageUrl) => {
  try {
    if (!imageUrl || typeof imageUrl !== 'string') return;

    // Extract public_id from Cloudinary URL
    // URL format: https://res.cloudinary.com/<cloud>/image/upload/v1234567890/cmopol/products/abc123.jpg
    const urlParts = imageUrl.split('/upload/');
    if (urlParts.length < 2) return;

    // Remove version prefix (v1234567890/) and file extension
    const pathWithVersion = urlParts[1];
    const pathWithoutVersion = pathWithVersion.replace(/^v\d+\//, '');
    const publicId = pathWithoutVersion.replace(/\.[^/.]+$/, '');

    if (publicId) {
      await cloudinary.uploader.destroy(publicId);
    }
  } catch (err) {
    console.warn('Cloudinary delete warning:', err.message);
  }
};

/**
 * Wraps multer middleware to convert multer errors into our standard
 * application error format (with statusCode) for the global error handler.
 */
export const handleMulterError = (uploadMiddleware) => {
  return (req, res, next) => {
    uploadMiddleware(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          const error = new Error(
            err.code === 'LIMIT_FILE_SIZE'
              ? `File too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB per image.`
              : err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE'
                ? `Too many files. Maximum ${MAX_FILES} images allowed per upload.`
                : `Upload error: ${err.message}`,
          );
          error.statusCode = 400;
          return next(error);
        }
        return next(err);
      }
      next();
    });
  };
};
