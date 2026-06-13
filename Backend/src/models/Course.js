const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner'
    },
    description: {
      type: String,
      required: true,
      maxlength: 1000
    },
    durationWeeks: {
      type: Number,
      default: 8,
      min: 1
    },
    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    modules: [
      {
        title: { type: String, required: true },
        contentType: {
          type: String,
          enum: ['video', 'article', 'live', 'project'],
          default: 'video'
        },
        resourceUrl: String,
        estimatedHours: { type: Number, default: 2 }
      }
    ],
    enrolledStudents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    outcomes: [String],
    tags: [String],
    status: {
      type: String,
      enum: ['draft', 'active', 'archived'],
      default: 'active'
    },
    accent: {
      type: String,
      default: '#0f766e'
    }
  },
  { timestamps: true }
);

courseSchema.pre('findOneAndDelete', async function (next) {
  const docToDel = await this.model.findOne(this.getQuery());
  if (docToDel) {
    const Assignment = mongoose.model('Assignment');
    const Submission = mongoose.model('Submission');
    const assignments = await Assignment.find({ course: docToDel._id });
    const assignmentIds = assignments.map((a) => a._id);
    await Submission.deleteMany({ assignment: { $in: assignmentIds } });
    await Assignment.deleteMany({ course: docToDel._id });
  }
  next();
});

module.exports = mongoose.model('Course', courseSchema);
