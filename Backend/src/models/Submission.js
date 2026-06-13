const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment',
      required: true
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    answerText: {
      type: String,
      required: true,
      maxlength: 4000
    },
    attachmentUrl: String,
    score: {
      type: Number,
      min: 0
    },
    feedback: String,
    status: {
      type: String,
      enum: ['submitted', 'evaluated', 'needs-revision'],
      default: 'submitted'
    },
    submittedAt: {
      type: Date,
      default: Date.now
    },
    evaluatedAt: Date
  },
  { timestamps: true }
);

submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Submission', submissionSchema);
