const express = require('express');

const { authorize, protect } = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');
const Course = require('../models/Course');

const router = express.Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const query = {};

    if (req.query.status) {
      query.status = req.query.status;
    }

    if (req.query.mine === 'true' && req.user.role === 'trainer') {
      query.trainer = req.user._id;
    }

    if (req.query.enrolled === 'true' && req.user.role === 'student') {
      query.enrolledStudents = req.user._id;
    }

    const courses = await Course.find(query)
      .populate('trainer', 'name email avatarColor')
      .populate('enrolledStudents', 'name email')
      .sort({ createdAt: -1 });

    res.json(courses);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', protect, async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('trainer', 'name email avatarColor')
      .populate('enrolledStudents', 'name email skills');

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    res.json(course);
  } catch (error) {
    next(error);
  }
});

router.post(
  '/',
  protect,
  authorize('admin', 'trainer'),
  requireFields('title', 'category', 'description'),
  async (req, res, next) => {
    try {
      const course = await Course.create({
        ...req.body,
        trainer: req.user.role === 'trainer' ? req.user._id : req.body.trainer || req.user._id
      });

      const populated = await course.populate('trainer', 'name email avatarColor');
      res.status(201).json(populated);
    } catch (error) {
      next(error);
    }
  }
);

router.patch('/:id', protect, authorize('admin', 'trainer'), async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const isOwner = String(course.trainer) === String(req.user._id);

    if (req.user.role === 'trainer' && !isOwner) {
      return res.status(403).json({ message: 'Only the assigned trainer can update this course' });
    }

    Object.assign(course, req.body);
    await course.save();
    const populated = await course.populate('trainer', 'name email avatarColor');
    res.json(populated);
  } catch (error) {
    next(error);
  }
});

router.post('/:id/enroll', protect, authorize('student'), async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const alreadyEnrolled = course.enrolledStudents.some(
      (studentId) => String(studentId) === String(req.user._id)
    );

    if (!alreadyEnrolled) {
      course.enrolledStudents.push(req.user._id);
      await course.save();
    }

    await course.populate([
      { path: 'trainer', select: 'name email avatarColor' },
      { path: 'enrolledStudents', select: 'name email' }
    ]);

    res.json(course);
  } catch (error) {
    next(error);
  }
});
router.delete(
  '/:id',
  protect,
  authorize('admin', 'trainer'),
  async (req, res, next) => {
    try {
      const course = await Course.findById(req.params.id);

      if (!course) {
        return res.status(404).json({
          message: 'Course not found'
        });
      }

      const isOwner =
        String(course.trainer) === String(req.user._id);

      if (
        req.user.role === 'trainer' &&
        !isOwner
      ) {
        return res.status(403).json({
          message: 'Only the assigned trainer can delete this course'
        });
      }

      await Course.findByIdAndDelete(req.params.id);

      res.json({
        success: true,
        message: 'Course deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
