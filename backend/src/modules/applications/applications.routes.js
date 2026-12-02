import { Router } from 'express';
import {
  applicationsStore,
  createNotificationRecord,
  servicesStore,
  usersStore,
} from '../../config/dataStore.js';
import { authenticate, authorizeRoles } from '../../middleware/authMiddleware.js';
import { AppError } from '../../middleware/errorMiddleware.js';

const VALID_STATUSES = [
  'Submitted',
  'Under Verification',
  'Under Review',
  'Additional Information Required',
  'Approved',
  'Rejected',
];

const router = Router();
router.use(authenticate);

function canAccessApplication(app, user) {
  if (user.role === 'admin') return true;
  if (user.role === 'citizen') return app.citizenId === user.id;
  if (user.role === 'officer') return app.department === user.department;
  return false;
}

router.get('/', (req, res) => {
  const scoped = applicationsStore.filter((app) =>
    canAccessApplication(app, req.user)
  );
  return res.status(200).json({
    success: true,
    data: { count: scoped.length, applications: scoped },
  });
});

router.get('/:id', (req, res, next) => {
  const application = applicationsStore.find((a) => a.id === req.params.id);
  if (!application) {
    return next(new AppError('Application not found.', 404));
  }
  if (!canAccessApplication(application, req.user)) {
    return next(
      new AppError('Forbidden: Not authorized to view this application.', 403)
    );
  }
  return res.status(200).json({
    success: true,
    data: { application },
  });
});

router.post('/', authorizeRoles('citizen'), (req, res, next) => {
  const service = servicesStore.find((s) => s.id === req.body.serviceId);
  if (!service) {
    return next(new AppError('Selected service does not exist.', 404));
  }

  const appId = `SGV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const today = new Date().toISOString().slice(0, 10);
  const timestamp = new Date().toLocaleString();

  const docs = (req.body.documents || []).map((doc, idx) => ({
    id: `DOC-${Date.now()}-${idx}`,
    type: doc.type || 'Supporting Proof',
    fileName: doc.fileName || 'uploaded_document.pdf',
    size: doc.size || '250 KB',
    status: 'Pending',
    note: '',
    uploadedAt: today,
  }));

  const newApp = {
    id: appId,
    citizenId: req.user.id,
    citizenName: req.user.fullName,
    serviceId: service.id,
    serviceTitle: service.title,
    department: service.department,
    submittedDate: today,
    updatedDate: today,
    status: 'Submitted',
    officerRemarks: 'Application received. Pending initial verification.',
    formData: req.body.formData || {},
    documents: docs,
    timeline: [
      {
        status: 'Submitted',
        date: timestamp,
        actor: 'Citizen Portal',
        note: `Submitted ${service.title} application (${appId}).`,
      },
    ],
  };

  applicationsStore.unshift(newApp);

  createNotificationRecord({
    userId: req.user.id,
    title: `Application Submitted — ${appId}`,
    message: `Your ${service.title} application has been received by ${service.department}.`,
    type: 'Application',
    relatedRoute: `/citizen/applications/${appId}`,
  });

  usersStore
    .filter((u) => u.role === 'officer' && u.department === service.department)
    .forEach((off) => {
      createNotificationRecord({
        userId: off.id,
        title: `New Application — ${appId}`,
        message: `${req.user.fullName} submitted ${service.title}.`,
        type: 'Application',
        relatedRoute: `/officer/applications/${appId}`,
      });
    });

  return res.status(201).json({
    success: true,
    data: { application: newApp },
  });
});

router.patch('/:id/status', authorizeRoles('officer'), (req, res, next) => {
  const application = applicationsStore.find((a) => a.id === req.params.id);
  if (!application) {
    return next(new AppError('Application not found.', 404));
  }
  if (application.department !== req.user.department) {
    return next(
      new AppError(
        `Forbidden: Only ${application.department} officers can update this record.`,
        403
      )
    );
  }

  const { status, remarks } = req.body;
  if (!VALID_STATUSES.includes(status)) {
    return next(new AppError('Invalid application status value.', 400));
  }
  if (
    (status === 'Rejected' || status === 'Additional Information Required') &&
    (!remarks || String(remarks).trim().length < 5)
  ) {
    return next(
      new AppError(
        'Remarks are required when rejecting or requesting additional information.',
        400
      )
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  application.status = status;
  application.updatedDate = today;
  application.officerRemarks =
    String(remarks || '').trim() || `Updated to ${status}.`;
  application.timeline.push({
    status,
    date: new Date().toLocaleString(),
    actor: `Officer ${req.user.fullName}`,
    note: application.officerRemarks,
  });

  createNotificationRecord({
    userId: application.citizenId,
    title: `${status} — ${application.id}`,
    message: application.officerRemarks,
    type: 'Application',
    relatedRoute: `/citizen/applications/${application.id}`,
  });

  return res.status(200).json({
    success: true,
    data: { application },
  });
});

router.patch('/:id/documents/:docId', (req, res, next) => {
  const application = applicationsStore.find((a) => a.id === req.params.id);
  if (!application) {
    return next(new AppError('Application not found.', 404));
  }
  const doc = application.documents.find((d) => d.id === req.params.docId);
  if (!doc) {
    return next(new AppError('Document not found.', 404));
  }

  if (req.user.role === 'officer') {
    if (application.department !== req.user.department) {
      return next(new AppError('Forbidden: Department mismatch.', 403));
    }
    doc.status = req.body.status || 'Verified';
    doc.note = req.body.note || '';
    return res.status(200).json({ success: true, data: { application } });
  }

  if (req.user.role === 'citizen' && application.citizenId === req.user.id) {
    doc.fileName = req.body.fileName || doc.fileName;
    doc.size = req.body.size || doc.size;
    doc.status = 'Pending';
    doc.note = 'Re-uploaded by citizen';
    application.status = 'Under Verification';
    application.updatedDate = new Date().toISOString().slice(0, 10);
    application.timeline.push({
      status: 'Under Verification',
      date: new Date().toLocaleString(),
      actor: 'Citizen Portal',
      note: `Re-uploaded ${doc.fileName} for verification.`,
    });
    return res.status(200).json({ success: true, data: { application } });
  }

  return next(new AppError('Forbidden: Not authorized to update document.', 403));
});

export default router;
