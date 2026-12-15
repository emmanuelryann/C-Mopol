import { Router } from 'express';
import mongoose from 'mongoose';
import User from '../models/user.js';
import Product from '../models/product.js';
import Category from '../models/category.js';
import Order from '../models/order.js';
import Session from '../models/session.js';
import Cart from '../models/cart.js';
import Favorite from '../models/favorite.js';
import Address from '../models/address.js';
import AuditLog from '../models/auditLog.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import {
  validate,
  adminUpdateUser,
  adminUpdatePaymentStatus,
} from '../middlewares/validation.js';

const router = Router();

// All admin routes require authentication + admin role
router.use(authenticate, authorize('admin'));

// ── Payment Status Transitions ─────────────────────────────────
const PAYMENT_TRANSITIONS = {
  pending: ['completed', 'failed'],
  failed: ['pending', 'completed'],
  completed: ['refunded'],
  refunded: [],
};

// ─────────────────────────────────────────────────────────────────
//  DASHBOARD
// ─────────────────────────────────────────────────────────────────

router.get('/dashboard', async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalProducts,
      activeProducts,
      totalCategories,
      totalOrders,
      ordersByStatus,
      revenueResult,
      lowStockProducts,
      outOfStockProducts,
      recentOrders,
    ] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Category.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { paymentStatus: 'completed' } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
            averageOrderValue: { $avg: '$totalAmount' },
          },
        },
      ]),
      Product.countDocuments({ isActive: true, stock: { $gt: 0, $lte: 10 } }),
      Product.countDocuments({ isActive: true, stock: 0 }),
      Order.find()
        .populate('user', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    // Convert ordersByStatus array to an object
    const statusBreakdown = {};
    for (const entry of ordersByStatus) {
      statusBreakdown[entry._id] = entry.count;
    }

    const revenue = revenueResult[0] || { totalRevenue: 0, averageOrderValue: 0 };

    res.status(200).json({
      success: true,
      message: 'Dashboard statistics retrieved.',
      data: {
        users: {
          total: totalUsers,
        },
        products: {
          total: totalProducts,
          active: activeProducts,
          archived: totalProducts - activeProducts,
        },
        categories: {
          total: totalCategories,
        },
        orders: {
          total: totalOrders,
          statusBreakdown,
        },
        revenue: {
          total: Math.round(revenue.totalRevenue * 100) / 100,
          averageOrderValue: Math.round(revenue.averageOrderValue * 100) / 100,
        },
        inventory: {
          lowStock: lowStockProducts,
          outOfStock: outOfStockProducts,
        },
        recentOrders,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ─────────────────────────────────────────────────────────────────
//  USER MANAGEMENT
// ─────────────────────────────────────────────────────────────────

// List all users with filtering and pagination
router.get('/users', async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      role,
      status,
      search,
      sort = '-createdAt',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const filter = {};
    const isSuperAdmin = req.user.role === 'super_admin';

    if (typeof role === 'string' && ['customer', 'admin', 'super_admin'].includes(role)) {
      if (!isSuperAdmin && role === 'super_admin') {
        filter.role = '__hidden_super_admin__';
      } else {
        filter.role = role;
      }
    } else if (!isSuperAdmin) {
      filter.role = { $ne: 'super_admin' };
    }

    if (typeof status === 'string' && ['active', 'suspended'].includes(status)) {
      filter.status = status;
    }

    if (typeof search === 'string' && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchRegex = new RegExp(escaped, 'i');
      filter.$or = [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { email: searchRegex },
      ];
    }

    const allowedSort = ['createdAt', 'firstName', 'lastName', 'email', 'role', 'status'];
    const sortOptions = {};
    String(sort)
      .split(',')
      .forEach((field) => {
        const trimmed = field.trim();
        const key = trimmed.startsWith('-') ? trimmed.slice(1) : trimmed;
        if (allowedSort.includes(key)) {
          sortOptions[key] = trimmed.startsWith('-') ? -1 : 1;
        }
      });
    if (Object.keys(sortOptions).length === 0) {
      sortOptions.createdAt = -1;
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-__v')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum),
      User.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.status(200).json({
      success: true,
      message: 'Users retrieved.',
      data: {
        users,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

// Get a single user by ID
router.get('/users/:id', async (req, res, next) => {
  try {
    const userId = req.params.id?.toLowerCase();
    if (!mongoose.isValidObjectId(userId)) {
      const error = new Error('Invalid user ID.');
      error.statusCode = 400;
      return next(error);
    }

    const user = await User.findById(userId).select('-__v');

    if (!user || (user.role === 'super_admin' && req.user.role !== 'super_admin')) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      return next(error);
    }

    // Fetch user's order summary and saved addresses in parallel
    const [orderSummary, addresses] = await Promise.all([
      Order.aggregate([
        { $match: { user: user._id, status: { $nin: ['cancelled', 'failed'] } } },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalSpent: { $sum: '$totalAmount' },
          },
        },
      ]),
      Address.find({ user: user._id }).sort({ isDefault: -1, createdAt: -1 }),
    ]);

    const stats = orderSummary[0] || { totalOrders: 0, totalSpent: 0 };

    res.status(200).json({
      success: true,
      message: 'User retrieved.',
      data: {
        user,
        addresses,
        orderStats: {
          totalOrders: stats.totalOrders,
          totalSpent: Math.round(stats.totalSpent * 100) / 100,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

// Update a user's profile, role, or status (silent — no notification sent to user)
router.patch('/users/:id', validate(adminUpdateUser), async (req, res, next) => {
  try {
    const userId = req.params.id?.toLowerCase();
    if (!mongoose.isValidObjectId(userId)) {
      const error = new Error('Invalid user ID.');
      error.statusCode = 400;
      return next(error);
    }

    const isSelf = userId === req.user._id.toString().toLowerCase();
    const isSuperAdmin = req.user.role === 'super_admin';

    const user = await User.findById(userId);

    if (!user || (user.role === 'super_admin' && !isSuperAdmin)) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      return next(error);
    }

    if (isSelf && !isSuperAdmin) {
      const error = new Error('Regular admins cannot modify their own account information.');
      error.statusCode = 403;
      return next(error);
    }

    if (!isSelf && user.role === 'admin' && !isSuperAdmin) {
      const error = new Error('Only super admins can modify regular admin accounts.');
      error.statusCode = 403;
      return next(error);
    }

    if (isSelf && (req.body.role !== undefined || req.body.status !== undefined)) {
      const error = new Error('You cannot modify your own role or status.');
      error.statusCode = 400;
      return next(error);
    }

    if (req.body.role !== undefined) {
      if (!isSuperAdmin && ['admin', 'super_admin'].includes(req.body.role)) {
        const error = new Error('Only super admins can assign administrator roles.');
        error.statusCode = 403;
        return next(error);
      }
      user.role = req.body.role;
    }

    if (req.body.firstName !== undefined) {
      user.firstName = req.body.firstName.trim();
    }
    if (req.body.lastName !== undefined) {
      user.lastName = req.body.lastName.trim();
    }
    if (req.body.phone !== undefined) {
      user.phone = req.body.phone ? req.body.phone.trim() : null;
    }
    if (req.body.email !== undefined) {
      const normalizedEmail = req.body.email.trim().toLowerCase();
      if (normalizedEmail !== user.email) {
        const existing = await User.findOne({ email: normalizedEmail, _id: { $ne: user._id } });
        if (existing) {
          const error = new Error('This email address is already in use by another account.');
          error.statusCode = 409;
          return next(error);
        }
        user.email = normalizedEmail;
      }
    }

    if (req.body.status !== undefined) {
      user.status = req.body.status;

      // Invalidate all sessions when suspending
      if (req.body.status !== 'active') {
        await Session.deleteMany({ user: user._id });
      }
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'User updated.',
      data: { user },
    });
  } catch (err) {
    next(err);
  }
});

// Permanently delete a user and their associated records
router.delete('/users/:id', async (req, res, next) => {
  try {
    const userId = req.params.id?.toLowerCase();
    if (!mongoose.isValidObjectId(userId)) {
      const error = new Error('Invalid user ID.');
      error.statusCode = 400;
      return next(error);
    }

    if (userId === req.user._id.toString().toLowerCase()) {
      const error = new Error('You cannot delete your own admin account.');
      error.statusCode = 400;
      return next(error);
    }

    const user = await User.findById(userId);
    if (!user || (user.role === 'super_admin' && req.user.role !== 'super_admin')) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      return next(error);
    }

    if (['admin', 'super_admin'].includes(user.role) && req.user.role !== 'super_admin') {
      const error = new Error('Only a super admin can delete administrator accounts.');
      error.statusCode = 403;
      return next(error);
    }

    await Promise.all([
      Session.deleteMany({ user: user._id }),
      Cart.deleteMany({ user: user._id }),
      Favorite.deleteMany({ user: user._id }),
      Address.deleteMany({ user: user._id }),
    ]);

    await User.findByIdAndDelete(user._id);

    res.status(200).json({
      success: true,
      message: `User ${user.email} permanently deleted.`,
    });
  } catch (err) {
    next(err);
  }
});

// ─────────────────────────────────────────────────────────────────
//  SESSION MANAGEMENT
// ─────────────────────────────────────────────────────────────────

// View all active sessions for a specific user
router.get('/users/:userId/sessions', async (req, res, next) => {
  try {
    const userId = req.params.userId?.toLowerCase();
    if (!mongoose.isValidObjectId(userId)) {
      const error = new Error('Invalid user ID.');
      error.statusCode = 400;
      return next(error);
    }

    const user = await User.findById(userId).select('firstName lastName email');
    if (!user) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      return next(error);
    }

    const sessions = await Session.find({ user: user._id })
      .select('userAgent ipAddress deviceId lastActiveAt createdAt expiresAt')
      .sort({ lastActiveAt: -1 });

    res.status(200).json({
      success: true,
      message: `Active sessions for ${user.firstName} ${user.lastName}.`,
      data: {
        user: {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        },
        sessions,
        count: sessions.length,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Force-logout a specific user from all devices
router.delete('/users/:userId/sessions', async (req, res, next) => {
  try {
    const userId = req.params.userId?.toLowerCase();
    if (!mongoose.isValidObjectId(userId)) {
      const error = new Error('Invalid user ID.');
      error.statusCode = 400;
      return next(error);
    }

    const user = await User.findById(userId).select('firstName lastName email');
    if (!user) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      return next(error);
    }

    const result = await Session.deleteMany({ user: user._id });

    res.status(200).json({
      success: true,
      message: `All sessions revoked for ${user.firstName} ${user.lastName}. ${result.deletedCount} session(s) terminated.`,
      data: {
        deletedCount: result.deletedCount,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Sitewide active session statistics
router.get('/sessions/stats', async (req, res, next) => {
  try {
    const [totalSessions, uniqueUsers, byDevice] = await Promise.all([
      Session.countDocuments(),
      Session.distinct('user').then((ids) => ids.length),
      Session.aggregate([
        {
          $addFields: {
            deviceType: {
              $switch: {
                branches: [
                  {
                    case: {
                      $regexMatch: {
                        input: '$userAgent',
                        regex: /Mobile|Android|iPhone|iPad/i,
                      },
                    },
                    then: 'mobile',
                  },
                  {
                    case: {
                      $regexMatch: {
                        input: '$userAgent',
                        regex: /Macintosh|Windows|Linux|CrOS/i,
                      },
                    },
                    then: 'desktop',
                  },
                ],
                default: 'other',
              },
            },
          },
        },
        { $group: { _id: '$deviceType', count: { $sum: 1 } } },
      ]),
    ]);

    // Convert aggregation array to object { desktop: 5, mobile: 3, other: 1 }
    const deviceBreakdown = {};
    byDevice.forEach((d) => {
      deviceBreakdown[d._id] = d.count;
    });

    res.status(200).json({
      success: true,
      message: 'Session statistics retrieved.',
      data: {
        totalActiveSessions: totalSessions,
        uniqueLoggedInUsers: uniqueUsers,
        deviceBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ─────────────────────────────────────────────────────────────────
//  INVENTORY MONITORING
// ─────────────────────────────────────────────────────────────────

// Get inventory overview with low/out-of-stock products
router.get('/inventory', async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      stockFilter,
      sort = 'stock',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const filter = { isActive: true };

    // Filter by stock level
    if (stockFilter === 'out') {
      filter.stock = 0;
    } else if (stockFilter === 'low') {
      filter.stock = { $gt: 0, $lte: 10 };
    } else if (stockFilter === 'healthy') {
      filter.stock = { $gt: 10 };
    }

    const allowedSort = ['stock', 'name', 'price', 'createdAt'];
    const sortOptions = {};
    String(sort)
      .split(',')
      .forEach((field) => {
        const trimmed = field.trim();
        const key = trimmed.startsWith('-') ? trimmed.slice(1) : trimmed;
        if (allowedSort.includes(key)) {
          sortOptions[key] = trimmed.startsWith('-') ? -1 : 1;
        }
      });
    if (Object.keys(sortOptions).length === 0) {
      sortOptions.stock = 1;
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .select('name slug sku stock price isActive category')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limitNum);

    // Aggregate stock level summary
    const [summary] = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalStock: { $sum: '$stock' },
          outOfStock: {
            $sum: { $cond: [{ $eq: ['$stock', 0] }, 1, 0] },
          },
          lowStock: {
            $sum: {
              $cond: [{ $and: [{ $gt: ['$stock', 0] }, { $lte: ['$stock', 10] }] }, 1, 0],
            },
          },
          totalValue: { $sum: { $multiply: ['$stock', '$price'] } },
        },
      },
    ]);

    const stats = summary || {
      totalProducts: 0,
      totalStock: 0,
      outOfStock: 0,
      lowStock: 0,
      totalValue: 0,
    };

    res.status(200).json({
      success: true,
      message: 'Inventory retrieved.',
      data: {
        summary: {
          totalProducts: stats.totalProducts,
          totalStock: stats.totalStock,
          outOfStock: stats.outOfStock,
          lowStock: stats.lowStock,
          inventoryValue: Math.round(stats.totalValue * 100) / 100,
        },
        products,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

// ─────────────────────────────────────────────────────────────────
//  PAYMENT STATUS & RECORDS
// ─────────────────────────────────────────────────────────────────

// List payment records across orders
router.get('/payments', async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      paymentStatus,
      paymentMethod,
      sort = '-createdAt',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const filter = {};

    if (typeof paymentStatus === 'string' && ['pending', 'completed', 'failed', 'refunded'].includes(paymentStatus)) {
      filter.paymentStatus = paymentStatus;
    }

    if (typeof paymentMethod === 'string' && paymentMethod.trim()) {
      filter.paymentMethod = paymentMethod.trim();
    }

    const allowedSort = ['createdAt', 'totalAmount', 'paidAt', 'paymentStatus'];
    const sortOptions = {};
    String(sort)
      .split(',')
      .forEach((field) => {
        const trimmed = field.trim();
        const key = trimmed.startsWith('-') ? trimmed.slice(1) : trimmed;
        if (allowedSort.includes(key)) {
          sortOptions[key] = trimmed.startsWith('-') ? -1 : 1;
        }
      });
    if (Object.keys(sortOptions).length === 0) {
      sortOptions.createdAt = -1;
    }

    const [payments, total, summary] = await Promise.all([
      Order.find(filter)
        .select('orderNumber user totalAmount paymentStatus paymentMethod paidAt createdAt')
        .populate('user', 'firstName lastName email')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum),
      Order.countDocuments(filter),
      Order.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: '$totalAmount' },
            completedAmount: {
              $sum: {
                $cond: [{ $eq: ['$paymentStatus', 'completed'] }, '$totalAmount', 0],
              },
            },
          },
        },
      ]),
    ]);

    const totalPages = Math.ceil(total / limitNum);
    const stats = summary[0] || { totalAmount: 0, completedAmount: 0 };

    res.status(200).json({
      success: true,
      message: 'Payment records retrieved.',
      data: {
        summary: {
          totalAmount: Math.round(stats.totalAmount * 100) / 100,
          completedAmount: Math.round(stats.completedAmount * 100) / 100,
        },
        payments,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

// Update payment status on an order
router.patch('/orders/:id/payment', validate(adminUpdatePaymentStatus), async (req, res, next) => {
  try {
    const orderId = req.params.id?.toLowerCase();
    if (!mongoose.isValidObjectId(orderId)) {
      const error = new Error('Invalid order ID.');
      error.statusCode = 400;
      return next(error);
    }

    const { paymentStatus } = req.body;

    const existing = await Order.findById(orderId);
    if (!existing) {
      const error = new Error('Order not found.');
      error.statusCode = 404;
      return next(error);
    }

    const allowed = PAYMENT_TRANSITIONS[existing.paymentStatus];
    if (!allowed || !allowed.includes(paymentStatus)) {
      const error = new Error(
        `Cannot change payment from "${existing.paymentStatus}" to "${paymentStatus}".`,
      );
      error.statusCode = 400;
      return next(error);
    }

    if (['cancelled', 'failed'].includes(existing.status) && paymentStatus === 'completed') {
      const error = new Error('Cannot mark a cancelled or failed order as paid.');
      error.statusCode = 400;
      return next(error);
    }

    if (
      paymentStatus === 'completed' &&
      !['cash_on_delivery', 'bank_transfer'].includes(existing.paymentMethod)
    ) {
      const error = new Error(
        'Only cash on delivery or bank transfer orders can be manually marked as completed by admin. Online card/mobile payments must be verified through the payment gateway.',
      );
      error.statusCode = 400;
      return next(error);
    }

    const updateFields = { paymentStatus };
    if (paymentStatus === 'completed') {
      updateFields.paidAt = new Date();
    }

    const updatedOrder = await Order.findOneAndUpdate(
      { _id: orderId, paymentStatus: existing.paymentStatus },
      updateFields,
      { new: true },
    ).populate('user', 'firstName lastName email');

    if (!updatedOrder) {
      const error = new Error(
        'Payment status was modified by another request. Please refresh and try again.',
      );
      error.statusCode = 409;
      return next(error);
    }

    res.status(200).json({
      success: true,
      message: `Payment status updated to "${paymentStatus}".`,
      data: { order: updatedOrder },
    });
  } catch (err) {
    next(err);
  }
});

// ─────────────────────────────────────────────────────────────────
//  SECURITY & AUDIT LOGS
// ─────────────────────────────────────────────────────────────────

router.get('/audit-logs', authorize('super_admin'), async (req, res, next) => {
  try {
    const { page = 1, limit = 25, category, status } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
    const skip = (pageNum - 1) * limitNum;

    const filter = {};
    if (typeof category === 'string' && ['auth', 'admin', 'payment', 'security', 'system'].includes(category)) {
      filter.category = category;
    }
    if (typeof status === 'string' && ['success', 'failure', 'warning'].includes(status)) {
      filter.status = status;
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('actor', 'firstName lastName email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      AuditLog.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: 'Audit logs retrieved.',
      data: {
        logs,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
