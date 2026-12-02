import bcrypt from 'bcryptjs';
import { sanitizeUser, usersStore } from '../../config/dataStore.js';
import { AppError } from '../../middleware/errorMiddleware.js';

const ALLOWED_PROFILE_FIELDS = [
  'dob',
  'gender',
  'annualIncome',
  'occupation',
  'education',
  'category',
  'state',
  'district',
  'address',
];

export function getMyProfile(req, res, next) {
  const user = usersStore.find((u) => u.id === req.user.id);
  if (!user) {
    return next(new AppError('User not found.', 404));
  }
  return res.status(200).json({
    success: true,
    data: { user: sanitizeUser(user) },
  });
}

export function updateMyProfile(req, res, next) {
  const user = usersStore.find((u) => u.id === req.user.id);
  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  if (req.body.fullName !== undefined) {
    user.fullName = String(req.body.fullName).trim();
  }
  if (req.body.phone !== undefined) {
    user.phone = String(req.body.phone).trim();
  }

  if (req.body.profile && typeof req.body.profile === 'object') {
    user.profile = user.profile || {};
    ALLOWED_PROFILE_FIELDS.forEach((field) => {
      if (req.body.profile[field] !== undefined) {
        user.profile[field] = req.body.profile[field];
      }
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: sanitizeUser(user) },
  });
}

export async function changeMyPassword(req, res, next) {
  try {
    const user = usersStore.find((u) => u.id === req.user.id);
    if (!user) {
      return next(new AppError('User not found.', 404));
    }

    const valid = await bcrypt.compare(
      String(req.body.currentPassword),
      user.passwordHash
    );
    if (!valid) {
      return next(new AppError('Current password is incorrect.', 401));
    }

    user.passwordHash = await bcrypt.hash(String(req.body.newPassword), 10);

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

export function listAllUsers(_req, res) {
  return res.status(200).json({
    success: true,
    data: {
      users: usersStore.map(sanitizeUser),
    },
  });
}
