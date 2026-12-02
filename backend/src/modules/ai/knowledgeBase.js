import {
  SCHEMES_CATALOG,
  SERVICES_CATALOG,
} from '../../config/catalogData.js';

export const VERIFIED_SERVICES_KB = SERVICES_CATALOG.map((srv) => ({
  ...srv,
  eligibility: Array.isArray(srv.eligibility)
    ? srv.eligibility.join(' ')
    : srv.eligibility,
  steps: Array.isArray(srv.instructions)
    ? srv.instructions.join(' ')
    : srv.steps || '',
}));

export const VERIFIED_SCHEMES_KB = SCHEMES_CATALOG;

export const APPLICATION_WORKFLOW_KB = {
  statuses: [
    'Submitted',
    'Under Verification',
    'Under Review',
    'Additional Information Required',
    'Approved',
    'Rejected',
  ],
  uploadRules: 'Supported formats: PDF, JPG, PNG up to 5 MB per file.',
  reuploadRule:
    'If an officer sets status to "Additional Information Required", citizens can re-upload only the rejected document from Application Details without starting a new application.',
  appointmentRule:
    'Citizens can book 1 slot per date/time (no overlapping bookings) and cancel only upcoming Booked appointments.',
};

/**
 * In-memory conversation history store keyed by sessionId.
 */
export const chatHistoryStore = new Map();
