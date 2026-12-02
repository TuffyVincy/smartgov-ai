import { Router } from 'express';
import {
  appointmentsStore,
  createNotificationRecord,
} from '../../config/dataStore.js';
import { authenticate, authorizeRoles } from '../../middleware/authMiddleware.js';
import { AppError } from '../../middleware/errorMiddleware.js';

const router = Router();
router.use(authenticate);

const MAX_SLOT_CAPACITY = 3;

router.get('/', (req, res) => {
  const scoped = appointmentsStore.filter((apt) => {
    if (req.user.role === 'admin') return true;
    if (req.user.role === 'citizen') return apt.citizenId === req.user.id;
    if (req.user.role === 'officer') return apt.department === req.user.department;
    return false;
  });

  res.status(200).json({
    success: true,
    data: { count: scoped.length, appointments: scoped },
  });
});

router.post('/', authorizeRoles('citizen'), (req, res, next) => {
  const { officeId, officeName, department, date, timeSlot, purpose, applicationId } =
    req.body;

  if (!officeId || !date || !timeSlot || !purpose) {
    return next(
      new AppError('Office, date, time slot, and purpose are required.', 400)
    );
  }

  const slotCount = appointmentsStore.filter(
    (a) =>
      a.officeId === officeId &&
      a.date === date &&
      a.timeSlot === timeSlot &&
      a.status === 'Booked'
  ).length;

  if (slotCount >= MAX_SLOT_CAPACITY) {
    return next(new AppError('Selected time slot is full.', 409));
  }

  const conflict = appointmentsStore.some(
    (a) =>
      a.citizenId === req.user.id &&
      a.date === date &&
      a.timeSlot === timeSlot &&
      a.status === 'Booked'
  );

  if (conflict) {
    return next(
      new AppError(
        `Double booking blocked: You already have a booking on ${date} at ${timeSlot}.`,
        409
      )
    );
  }

  const created = {
    id: `APT-${Math.floor(500 + Math.random() * 499)}`,
    citizenId: req.user.id,
    citizenName: req.user.fullName,
    officeId,
    officeName: officeName || department,
    department,
    applicationId: applicationId || null,
    date,
    timeSlot,
    purpose: String(purpose).trim(),
    status: 'Booked',
  };

  appointmentsStore.unshift(created);
  createNotificationRecord({
    userId: req.user.id,
    title: `Appointment Confirmed — ${created.id}`,
    message: `${created.officeName} booked for ${date} (${timeSlot}).`,
    type: 'Appointment',
    relatedRoute: '/citizen/appointments',
  });

  return res.status(201).json({
    success: true,
    data: { appointment: created },
  });
});

router.patch('/:id/cancel', authorizeRoles('citizen'), (req, res, next) => {
  const apt = appointmentsStore.find((a) => a.id === req.params.id);
  if (!apt) return next(new AppError('Appointment not found.', 404));
  if (apt.citizenId !== req.user.id) {
    return next(new AppError('Forbidden: Not your appointment.', 403));
  }
  if (apt.status !== 'Booked') {
    return next(new AppError('Only upcoming Booked appointments can be cancelled.', 400));
  }
  apt.status = 'Cancelled';
  return res.status(200).json({ success: true, data: { appointment: apt } });
});

router.patch('/:id/status', authorizeRoles('officer'), (req, res, next) => {
  const apt = appointmentsStore.find((a) => a.id === req.params.id);
  if (!apt) return next(new AppError('Appointment not found.', 404));
  if (apt.department !== req.user.department) {
    return next(new AppError('Forbidden: Department mismatch.', 403));
  }
  apt.status = req.body.status || 'Completed';
  return res.status(200).json({ success: true, data: { appointment: apt } });
});

export default router;
