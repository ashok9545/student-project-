const express = require('express');

const Assignment = require('../models/Assignment');
const Course = require('../models/Course');
const Submission = require('../models/Submission');
const { authorize, protect } = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');

const router = express.Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const query = {};

    if (req.query.course) {
      query.course = req.query.course;
    }

    if (req.user.role === 'trainer' && req.query.mine === 'true') {
      query.trainer = req.user._id;
    }

    const assignments = await Assignment.find(query)
      .populate('course', 'title category accent')
      .populate('trainer', 'name email')
      .sort({ dueDate: 1 });

    res.json(assignments);
  } catch (error) {
    next(error);
  }
});

router.get('/submissions/mine', protect, authorize('student'), async (req, res, next) => {
  try {
    const submissions = await Submission.find({ student: req.user._id })
      .populate({
        path: 'assignment',
        populate: { path: 'course', select: 'title category' }
      })
      .sort({ createdAt: -1 });

    res.json(submissions);
  } catch (error) {
    next(error);
  }
});

router.post(
  '/',
  protect,
  authorize('trainer', 'admin'),
  requireFields('title', 'course', 'instructions', 'dueDate'),
  async (req, res, next) => {
    try {
      const course = await Course.findById(req.body.course);

      if (!course) {
        return res.status(404).json({ message: 'Course not found' });
      }

      if (req.user.role === 'trainer' && String(course.trainer) !== String(req.user._id)) {
        return res.status(403).json({ message: 'You can only add assignments to your courses' });
      }

      const assignment = await Assignment.create({
        ...req.body,
        trainer: req.user.role === 'trainer' ? req.user._id : course.trainer
      });

      const populated = await assignment.populate('course', 'title category accent');
      res.status(201).json(populated);
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/:id/submit',
  protect,
  authorize('student'),
  requireFields('answerText'),
  async (req, res, next) => {
    try {
      const assignment = await Assignment.findById(req.params.id).populate('course');

      if (!assignment) {
        return res.status(404).json({ message: 'Assignment not found' });
      }

      const enrolled = assignment.course.enrolledStudents.some(
        (studentId) => String(studentId) === String(req.user._id)
      );

      if (!enrolled) {
        return res.status(403).json({ message: 'Enroll in the course before submitting' });
      }

      const submission = await Submission.findOneAndUpdate(
        { assignment: assignment._id, student: req.user._id },
        {
          answerText: req.body.answerText,
          attachmentUrl: req.body.attachmentUrl,
          status: 'submitted',
          submittedAt: new Date()
        },
        { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
      ).populate('assignment', 'title maxScore dueDate');

      res.status(201).json(submission);
    } catch (error) {
      next(error);
    }
  }
);

router.get('/:id/submissions', protect, authorize('trainer', 'admin'), async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    if (req.user.role === 'trainer' && String(assignment.trainer) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only view submissions for your assignments' });
    }

    const submissions = await Submission.find({ assignment: assignment._id })
      .populate('student', 'name email skills')
      .sort({ createdAt: -1 });

    res.json(submissions);
  } catch (error) {
    next(error);
  }
});

router.patch(
  '/submissions/:submissionId/evaluate',
  protect,
  authorize('trainer', 'admin'),
  requireFields('score', 'feedback'),
  async (req, res, next) => {
    try {
      const submission = await Submission.findById(req.params.submissionId).populate('assignment');

      if (!submission) {
        return res.status(404).json({ message: 'Submission not found' });
      }

      if (
        req.user.role === 'trainer' &&
        String(submission.assignment.trainer) !== String(req.user._id)
      ) {
        return res.status(403).json({ message: 'You can only evaluate your assignments' });
      }

      submission.score = req.body.score;
      submission.feedback = req.body.feedback;
      submission.status = req.body.status || 'evaluated';
      submission.evaluatedAt = new Date();
      await submission.save();

      const populated = await submission.populate('student', 'name email skills');
      res.json(populated);
    } catch (error) {
      next(error);
    }
  }
);
router.get('/:id', protect, async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('course', 'title category')
      .populate('trainer', 'name email');

    if (!assignment) {
      return res.status(404).json({
        message: 'Assignment not found'
      });
    }

    res.json(assignment);
  } catch (error) {
    next(error);
  }
});
router.delete(
  '/:id',
  protect,
  authorize('trainer', 'admin'),
  async (req, res, next) => {
    try {
      const assignment = await Assignment.findById(req.params.id);

      if (!assignment) {
        return res.status(404).json({
          message: 'Assignment not found'
        });
      }

      if (
        req.user.role === 'trainer' &&
        String(assignment.trainer) !== String(req.user._id)
      ) {
        return res.status(403).json({
          message: 'You can only delete your assignments'
        });
      }

      await Assignment.findByIdAndDelete(req.params.id);

      res.json({
        success: true,
        message: 'Assignment deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);
module.exports = router;
