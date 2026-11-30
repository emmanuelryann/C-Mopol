import { Router } from 'express';
import mongoose from 'mongoose';
import Favorite from '../models/favorite.js';
import Product from '../models/product.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

// All favorite routes require an authenticated user
router.use(authenticate);

/**
 * Helper to populate and filter active favorite products for a user.
 */
const getPopulatedFavorites = async (userId) => {
  const favDoc = await Favorite.findOne({ user: userId }).populate({
    path: 'products',
    select: 'name slug price compareAtPrice images stock isPreOrder isActive category',
    populate: {
      path: 'category',
      select: 'name slug isActive',
    },
  });

  if (!favDoc || !Array.isArray(favDoc.products)) {
    return [];
  }

  return favDoc.products.filter(
    (p) => p && p.isActive && p.category && p.category.isActive,
  );
};

// GET /api/v1/favorites — Retrieve current user's favorites
router.get('/', async (req, res, next) => {
  try {
    const favorites = await getPopulatedFavorites(req.user._id);

    res.status(200).json({
      success: true,
      message: 'Favorites retrieved.',
      data: { favorites },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/favorites/toggle — Toggle a product in user's favorites
router.post('/toggle', async (req, res, next) => {
  try {
    const { productId } = req.body || {};

    if (!productId || !mongoose.isValidObjectId(productId)) {
      const error = new Error('A valid productId is required.');
      error.statusCode = 400;
      return next(error);
    }

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      const error = new Error('Product not found or unavailable.');
      error.statusCode = 404;
      return next(error);
    }

    let favDoc = await Favorite.findOne({ user: req.user._id });
    if (!favDoc) {
      favDoc = new Favorite({ user: req.user._id, products: [] });
    }

    const existingIdx = favDoc.products.findIndex(
      (id) => id.toString() === productId.toString(),
    );

    let isFavorited;
    if (existingIdx > -1) {
      favDoc.products.splice(existingIdx, 1);
      isFavorited = false;
    } else {
      favDoc.products.unshift(product._id);
      isFavorited = true;
    }

    await favDoc.save();
    const favorites = await getPopulatedFavorites(req.user._id);

    res.status(200).json({
      success: true,
      message: isFavorited ? 'Product added to favorites.' : 'Product removed from favorites.',
      data: {
        isFavorited,
        favorites,
      },
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/favorites/:productId — Remove a product from favorites
router.delete('/:productId', async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      const error = new Error('Invalid product ID.');
      error.statusCode = 400;
      return next(error);
    }

    const favDoc = await Favorite.findOne({ user: req.user._id });
    if (favDoc) {
      favDoc.products = favDoc.products.filter(
        (id) => id.toString() !== productId.toString(),
      );
      await favDoc.save();
    }

    const favorites = await getPopulatedFavorites(req.user._id);

    res.status(200).json({
      success: true,
      message: 'Product removed from favorites.',
      data: { favorites },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
