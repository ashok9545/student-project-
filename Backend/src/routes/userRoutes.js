const express = require('express');

const { authorize, protect } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

router.get('/me', protect, (req, res) => {
  res.json(req.user);
});

router.get('/', protect, authorize('admin'), async (_req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
});

router.patch('/me', protect, async (req, res, next) => {
  try {
    const editable = ['name', 'phone', 'instituteId', 'skills', 'bio', 'avatarColor'];
    const updates = {};

    editable.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true
    }).select('-password');

    res.json(user);
  } catch (error) {
    next(error);
  }
});
router.get(
  '/:id',
  protect,
  authorize('admin'),
  async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id)
        .select('-password');

      if (!user) {
        return res.status(404).json({
          message: 'User not found'
        });
      }

      res.json(user);
    } catch (error) {
      next(error);
    }
  }
);
router.patch(
  '/:id',
  protect,
  authorize('admin'),
  async (req, res, next) => {
    try {
      const user = await User.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true
        }
      ).select('-password');

      if (!user) {
        return res.status(404).json({
          message: 'User not found'
        });
      }

      res.json(user);
    } catch (error) {
      next(error);
    }
  }
);
router.delete(
  '/:id',
  protect,
  authorize('admin'),
  async (req, res, next) => {
    try {
      const user = await User.findByIdAndDelete(
        req.params.id
      );

      if (!user) {
        return res.status(404).json({
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);
router.patch(
  '/:id/role',
  protect,
  authorize('admin'),
  async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id);

      if (!user) {
        return res.status(404).json({
          message: 'User not found'
        });
      }

      user.role = req.body.role;

      await user.save();

      res.json({
        success: true,
        user
      });
    } catch (error) {
      next(error);
    }
  }
);
module.exports = router;
