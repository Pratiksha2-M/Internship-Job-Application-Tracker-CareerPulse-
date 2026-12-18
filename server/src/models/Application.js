import mongoose from 'mongoose';

export const APPLICATION_STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];
export const APPLICATION_TYPES = ['Internship', 'Job'];
export const WORK_MODES = ['Remote', 'Hybrid', 'Onsite'];

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      minlength: [2, 'Company name must be at least 2 characters'],
      maxlength: [100, 'Company name must be at most 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role / position title is required'],
      trim: true,
      minlength: [2, 'Role must be at least 2 characters'],
      maxlength: [120, 'Role must be at most 120 characters'],
    },
    type: {
      type: String,
      enum: {
        values: APPLICATION_TYPES,
        message: 'Type must be either Internship or Job',
      },
      default: 'Internship',
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Status must be Applied, Interview, Selected, or Rejected',
      },
      default: 'Applied',
      index: true,
    },
    workMode: {
      type: String,
      enum: {
        values: WORK_MODES,
        message: 'Work mode must be Remote, Hybrid, or Onsite',
      },
      default: 'Remote',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, 'Location must be at most 100 characters'],
      default: '',
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    compensation: {
      type: String,
      trim: true,
      maxlength: [60, 'Compensation must be at most 60 characters'],
      default: '',
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Job URL must be at most 500 characters'],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes must be at most 1000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ user: 1, status: 1, type: 1 });

export const Application = mongoose.model('Application', applicationSchema);
