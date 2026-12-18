export class AppError extends Error {
  constructor(message, statusCode = 400, errors = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
  }

  if (err.name === 'ValidationError') {
    const errors = {};
    for (const [field, detail] of Object.entries(err.errors || {})) {
      errors[field] = detail.message;
    }
    return res.status(400).json({
      message: 'Validation failed. Please check the highlighted fields.',
      errors,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      message: `Invalid ${err.path || 'identifier'} format.`,
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      message: `An account with that ${field} already exists.`,
      errors: { [field]: `This ${field} is already in use.` },
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      message: 'Malformed JSON request body.',
    });
  }

  console.error('Unhandled server error:', err);
  return res.status(500).json({
    message: 'An unexpected server error occurred. Please try again.',
  });
}
