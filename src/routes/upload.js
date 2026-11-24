import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth.js';
import {
  uploadProductImages,
  uploadSingleImage,
  deleteCloudinaryImage,
  handleMulterError,
} from '../middlewares/upload.js';
import Product from '../models/product.js';

const router = Router();

// All upload routes require admin authentication
router.use(authenticate, authorize('admin'));

// ── POST /images — Upload multiple product images ───────────────
// Accepts up to 6 images via multipart/form-data field "images".
// Returns an array of Cloudinary URLs ready to be assigned to a product.
router.post('/images', handleMulterError(uploadProductImages), async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      const error = new Error('No image files were uploaded. Use the "images" form field.');
      error.statusCode = 400;
      return next(error);
    }

    const uploadedUrls = req.files.map((file) => file.path);

    res.status(200).json({
      success: true,
      message: `${uploadedUrls.length} image(s) uploaded successfully.`,
      data: {
        images: uploadedUrls,
        count: uploadedUrls.length,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ── POST /image — Upload a single image ─────────────────────────
// Accepts 1 image via multipart/form-data field "image".
// Returns the Cloudinary URL.
router.post('/image', handleMulterError(uploadSingleImage), async (req, res, next) => {
  try {
    if (!req.file) {
      const error = new Error('No image file was uploaded. Use the "image" form field.');
      error.statusCode = 400;
      return next(error);
    }

    res.status(200).json({
      success: true,
      message: 'Image uploaded successfully.',
      data: {
        url: req.file.path,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ── POST /product/:productId/images — Upload and attach images to a product ──
// Uploads images and directly appends the URLs to the product's images array.
router.post(
  '/product/:productId/images',
  handleMulterError(uploadProductImages),
  async (req, res, next) => {
    try {
      if (!req.files || req.files.length === 0) {
        const error = new Error('No image files were uploaded.');
        error.statusCode = 400;
        return next(error);
      }

      const product = await Product.findById(req.params.productId);
      if (!product) {
        const error = new Error('Product not found.');
        error.statusCode = 404;
        return next(error);
      }

      const uploadedUrls = req.files.map((file) => file.path);

      // Append new images to the existing product images array
      product.images.push(...uploadedUrls);
      await product.save();

      const populated = await product.populate('category', 'name slug');

      res.status(200).json({
        success: true,
        message: `${uploadedUrls.length} image(s) uploaded and attached to product.`,
        data: {
          product: populated,
          newImages: uploadedUrls,
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

// ── DELETE /product/:productId/images — Remove specific image(s) from a product ──
// Body: { "urls": ["https://res.cloudinary.com/...image1.jpg"] }
// Removes the URLs from the product's images array AND deletes them from Cloudinary.
router.delete('/product/:productId/images', async (req, res, next) => {
  try {
    const { urls } = req.body;

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      const error = new Error('Provide an array of image URLs to delete in the "urls" field.');
      error.statusCode = 400;
      return next(error);
    }

    const product = await Product.findById(req.params.productId);
    if (!product) {
      const error = new Error('Product not found.');
      error.statusCode = 404;
      return next(error);
    }

    // Delete from Cloudinary in parallel
    const deletePromises = urls.map((url) => deleteCloudinaryImage(url));
    await Promise.allSettled(deletePromises);

    // Remove matching URLs from product images array
    product.images = product.images.filter((img) => !urls.includes(img));
    await product.save();

    const populated = await product.populate('category', 'name slug');

    res.status(200).json({
      success: true,
      message: `${urls.length} image(s) removed from product and deleted from cloud storage.`,
      data: { product: populated },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
