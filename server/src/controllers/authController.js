import { User } from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { validateLoginInput, validateRegisterInput } from '../middleware/validate.js';

function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = validateRegisterInput(req.body);

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError('An account with that email already exists.', 409, {
        email: 'This email is already registered.',
      });
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user._id.toString());

    res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = validateLoginInput(req.body);

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signToken(user._id.toString());
    res.json({
      message: 'Logged in successfully.',
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

export async function getCurrentUser(req, res) {
  res.json({
    user: serializeUser(req.user),
  });
}
