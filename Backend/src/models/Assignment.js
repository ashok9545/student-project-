const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },
    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    instructions: {
      type: String,
      required: true,
      maxlength: 1500
    },
    dueDate: {
      type: Date,
      required: true
    },
    maxScore: {
      type: Number,
      default: 100,
      min: 1
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open'
    }
  },
  { timestamps: true }
);

assignmentSchema.pre('findOneAndDelete', async function (next) {
  const docToDel = await this.model.findOne(this.getQuery());
  if (docToDel) {
    const Submission = mongoose.model('Submission');
    await Submission.deleteMany({ assignment: docToDel._id });
  }
  next();
});

module.exports = mongoose.model('Assignment', assignmentSchema);
