import mongoose from 'mongoose';
import {
  Application,
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
} from '../models/Application.js';
import { AppError } from '../middleware/errorHandler.js';
import { validateApplicationInput } from '../middleware/validate.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function assertValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid application ID.', 400);
  }
}

async function computeUserStats(userId) {
  const allApps = await Application.find({ user: userId }).select('status type').lean();

  const counts = {
    total: allApps.length,
    applied: 0,
    interview: 0,
    selected: 0,
    rejected: 0,
    internships: 0,
    jobs: 0,
  };

  for (const app of allApps) {
    if (app.status === 'Applied') counts.applied += 1;
    else if (app.status === 'Interview') counts.interview += 1;
    else if (app.status === 'Selected') counts.selected += 1;
    else if (app.status === 'Rejected') counts.rejected += 1;

    if (app.type === 'Internship') counts.internships += 1;
    else if (app.type === 'Job') counts.jobs += 1;
  }

  const progressed = counts.interview + counts.selected;
  counts.interviewRate = counts.total > 0 ? Math.round((progressed / counts.total) * 100) : 0;
  counts.selectionRate = counts.total > 0 ? Math.round((counts.selected / counts.total) * 100) : 0;

  return counts;
}

export async function listApplications(req, res, next) {
  try {
    const query = { user: req.user._id };
    const { search, status, type, sort } = req.query;

    if (status && status !== 'All') {
      if (!APPLICATION_STATUSES.includes(status)) {
        throw new AppError(`Invalid status filter: ${status}`, 400);
      }
      query.status = status;
    }

    if (type && type !== 'All') {
      if (!APPLICATION_TYPES.includes(type)) {
        throw new AppError(`Invalid type filter: ${type}`, 400);
      }
      query.type = type;
    }

    if (typeof search === 'string' && search.trim()) {
      const pattern = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [
        { company: pattern },
        { role: pattern },
        { location: pattern },
        { notes: pattern },
      ];
    }

    let sortOption = { appliedDate: -1, createdAt: -1 };
    if (sort === 'oldest') {
      sortOption = { appliedDate: 1, createdAt: 1 };
    } else if (sort === 'company') {
      sortOption = { company: 1, createdAt: -1 };
    }

    const [applications, stats] = await Promise.all([
      Application.find(query).sort(sortOption).lean(),
      computeUserStats(req.user._id),
    ]);

    res.json({
      applications,
      stats,
    });
  } catch (err) {
    next(err);
  }
}

export async function getApplicationStats(req, res, next) {
  try {
    const stats = await computeUserStats(req.user._id);
    res.json({ stats });
  } catch (err) {
    next(err);
  }
}

export async function createApplication(req, res, next) {
  try {
    const payload = validateApplicationInput(req.body, { partial: false });
    const application = await Application.create({
      ...payload,
      user: req.user._id,
    });

    res.status(201).json({
      message: 'Application added successfully.',
      application,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateApplication(req, res, next) {
  try {
    assertValidObjectId(req.params.id);
    const isPartial = req.method === 'PATCH';
    const payload = validateApplicationInput(req.body, { partial: isPartial });

    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: payload },
      { new: true, runValidators: true }
    );

    if (!application) {
      throw new AppError('Application not found.', 404);
    }

    res.json({
      message: 'Application updated successfully.',
      application,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteApplication(req, res, next) {
  try {
    assertValidObjectId(req.params.id);

    const deleted = await Application.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!deleted) {
      throw new AppError('Application not found.', 404);
    }

    res.json({
      message: 'Application deleted successfully.',
      id: req.params.id,
    });
  } catch (err) {
    next(err);
  }
}
