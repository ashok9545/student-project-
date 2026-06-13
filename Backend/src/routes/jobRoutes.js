const express = require('express');

const Application = require('../models/Application');
const Job = require('../models/Job');
const { authorize, protect } = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');

const router = express.Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const query = {};

    if (req.query.status) {
      query.status = req.query.status;
    }

    const jobs = await Job.find(query).populate('postedBy', 'name email role').sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    next(error);
  }
});

router.get('/applications/mine', protect, authorize('student'), async (req, res, next) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate('job', 'title company location type deadline')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    next(error);
  }
});

router.get('/applications', protect, authorize('admin'), async (_req, res, next) => {
  try {
    const applications = await Application.find()
      .populate('job', 'title company location type')
      .populate('student', 'name email skills')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    next(error);
  }
});

router.post(
  '/',
  protect,
  authorize('admin'),
  requireFields('title', 'company', 'location', 'description', 'eligibility', 'deadline'),
  async (req, res, next) => {
    try {
      const job = await Job.create({
        ...req.body,
        postedBy: req.user._id
      });

      res.status(201).json(job);
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/:id/apply',
  protect,
  authorize('student'),
  requireFields('coverLetter'),
  async (req, res, next) => {
    try {
      const job = await Job.findById(req.params.id);

      if (!job) {
        return res.status(404).json({ message: 'Job not found' });
      }

      if (job.status !== 'open') {
        return res.status(400).json({ message: 'This job is no longer accepting applications' });
      }

      const application = await Application.findOneAndUpdate(
        { job: job._id, student: req.user._id },
        {
          coverLetter: req.body.coverLetter,
          resumeUrl: req.body.resumeUrl,
          status: 'applied'
        },
        { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
      ).populate('job', 'title company location type deadline');

      res.status(201).json(application);
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  '/applications/:id/status',
  protect,
  authorize('admin'),
  requireFields('status'),
  async (req, res, next) => {
    try {
      const application = await Application.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status },
        { new: true, runValidators: true }
      )
        .populate('job', 'title company location type')
        .populate('student', 'name email skills');

      if (!application) {
        return res.status(404).json({ message: 'Application not found' });
      }

      res.json(application);
    } catch (error) {
      next(error);
    }
  }
);
router.get('/:id', protect, async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('postedBy', 'name email role');

    if (!job) {
      return res.status(404).json({
        message: 'Job not found'
      });
    }

    res.json(job);
  } catch (error) {
    next(error);
  }
});
router.patch(
  '/:id',
  protect,
  authorize('admin'),
  async (req, res, next) => {
    try {
      const job = await Job.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true
        }
      );

      if (!job) {
        return res.status(404).json({
          message: 'Job not found'
        });
      }

      res.json(job);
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
      const job = await Job.findByIdAndDelete(req.params.id);

      if (!job) {
        return res.status(404).json({
          message: 'Job not found'
        });
      }

      res.json({
        success: true,
        message: 'Job deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
