import {
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
  WORK_MODES,
} from '../models/Application.js';
import { AppError } from './errorHandler.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateRegisterInput(body = {}) {
  const errors = {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (name.length > 80) {
    errors.name = 'Name must be at most 80 characters.';
  }

  if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  } else if (password.length > 128) {
    errors.password = 'Password must be at most 128 characters.';
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError('Validation failed.', 400, errors);
  }

  return { name, email, password };
}

export function validateLoginInput(body = {}) {
  const errors = {};
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!password) {
    errors.password = 'Password is required.';
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError('Validation failed.', 400, errors);
  }

  return { email, password };
}

export function validateApplicationInput(body = {}, { partial = false } = {}) {
  const errors = {};
  const payload = {};

  if (!partial || body.company !== undefined) {
    const company = typeof body.company === 'string' ? body.company.trim() : '';
    if (company.length < 2) {
      errors.company = 'Company name must be at least 2 characters.';
    } else if (company.length > 100) {
      errors.company = 'Company name must be at most 100 characters.';
    } else {
      payload.company = company;
    }
  }

  if (!partial || body.role !== undefined) {
    const role = typeof body.role === 'string' ? body.role.trim() : '';
    if (role.length < 2) {
      errors.role = 'Role title must be at least 2 characters.';
    } else if (role.length > 120) {
      errors.role = 'Role title must be at most 120 characters.';
    } else {
      payload.role = role;
    }
  }

  if (body.type !== undefined) {
    if (!APPLICATION_TYPES.includes(body.type)) {
      errors.type = `Type must be one of: ${APPLICATION_TYPES.join(', ')}.`;
    } else {
      payload.type = body.type;
    }
  }

  if (body.status !== undefined) {
    if (!APPLICATION_STATUSES.includes(body.status)) {
      errors.status = `Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`;
    } else {
      payload.status = body.status;
    }
  }

  if (body.workMode !== undefined) {
    if (!WORK_MODES.includes(body.workMode)) {
      errors.workMode = `Work mode must be one of: ${WORK_MODES.join(', ')}.`;
    } else {
      payload.workMode = body.workMode;
    }
  }

  if (body.location !== undefined) {
    const location = typeof body.location === 'string' ? body.location.trim() : '';
    if (location.length > 100) {
      errors.location = 'Location must be at most 100 characters.';
    } else {
      payload.location = location;
    }
  }

  if (body.compensation !== undefined) {
    const compensation = typeof body.compensation === 'string' ? body.compensation.trim() : '';
    if (compensation.length > 60) {
      errors.compensation = 'Compensation must be at most 60 characters.';
    } else {
      payload.compensation = compensation;
    }
  }

  if (body.jobUrl !== undefined) {
    const jobUrl = typeof body.jobUrl === 'string' ? body.jobUrl.trim() : '';
    if (jobUrl && !isValidHttpUrl(jobUrl)) {
      errors.jobUrl = 'Job URL must start with http:// or https://.';
    } else if (jobUrl.length > 500) {
      errors.jobUrl = 'Job URL must be at most 500 characters.';
    } else {
      payload.jobUrl = jobUrl;
    }
  }

  if (body.notes !== undefined) {
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
    if (notes.length > 1000) {
      errors.notes = 'Notes must be at most 1000 characters.';
    } else {
      payload.notes = notes;
    }
  }

  if (body.appliedDate !== undefined && body.appliedDate !== '') {
    const parsedDate = new Date(body.appliedDate);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.appliedDate = 'Applied date must be a valid date.';
    } else {
      payload.appliedDate = parsedDate;
    }
  }

  if (partial && Object.keys(payload).length === 0 && Object.keys(errors).length === 0) {
    throw new AppError('No valid fields provided for update.', 400);
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError('Validation failed. Please fix the highlighted fields.', 400, errors);
  }

  return payload;
}
