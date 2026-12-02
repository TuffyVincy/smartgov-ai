import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { sanitizeUser, usersStore } from '../../config/dataStore.js';
import { AppError } from '../../middleware/errorMiddleware.js';

function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      department: user.department,
    },
    env.jwtSecret,
    { algorithm: 'HS256', expiresIn: env.jwtExpiresIn }
  );
}

export async function registerCitizen(req, res, next) {
  try {
    const email = String(req.body.email).trim().toLowerCase();
    const existing = usersStore.find((u) => u.email.toLowerCase() === email);
    if (existing) {
      return next(new AppError('An account with this email already exists.', 409));
    }

    const passwordHash = await bcrypt.hash(String(req.body.password), 10);
    const newUser = {
      id: `CIT-${Math.floor(1000 + Math.random() * 9000)}`,
      fullName: String(req.body.fullName).trim(),
      email,
      phone: String(req.body.phone).trim(),
      passwordHash,
      role: 'citizen', // Always enforce citizen role on public registration
      department: null,
      isActive: true,
      profile: {
        dob: '',
        gender: '',
        annualIncome: null,
        occupation: '',
        education: '',
        category: '',
        state: '',
        district: '',
        address: '',
      },
      createdAt: new Date().toISOString(),
    };

    usersStore.push(newUser);
    const token = signAccessToken(newUser);

    return res.status(201).json({
      success: true,
      message: 'Citizen account registered successfully.',
      data: {
        token,
        user: sanitizeUser(newUser),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const email = String(req.body.email).trim().toLowerCase();
    const user = usersStore.find((u) => u.email.toLowerCase() === email);

    if (!user) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const passwordMatches = await bcrypt.compare(
      String(req.body.password),
      user.passwordHash
    );
    if (!passwordMatches) {
      return next(new AppError('Invalid email or password.', 401));
    }

    if (!user.isActive) {
      return next(new AppError('Account is suspended. Contact the administrator.', 403));
    }

    const token = signAccessToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export function getCurrentUser(req, res, next) {
  const user = usersStore.find((u) => u.id === req.user.id);
  if (!user) {
    return next(new AppError('User not found.', 404));
  }
  return res.status(200).json({
    success: true,
    data: { user: sanitizeUser(user) },
  });
}

export function forgotPassword(req, res) {
  const email = String(req.body.email).trim().toLowerCase();
  return res.status(200).json({
    success: true,
    message: `If an account exists for ${email}, password reset instructions have been sent.`,
  });
}
