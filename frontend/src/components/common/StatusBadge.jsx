import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Info,
  ShieldCheck,
} from 'lucide-react';

const STATUS_MAP = {
  approved: { tone: 'success', icon: CheckCircle2, label: 'Approved' },
  verified: { tone: 'success', icon: CheckCircle2, label: 'Verified' },
  completed: { tone: 'success', icon: CheckCircle2, label: 'Completed' },
  booked: { tone: 'success', icon: CheckCircle2, label: 'Booked' },
  active: { tone: 'success', icon: CheckCircle2, label: 'Active' },
  submitted: { tone: 'info', icon: Info, label: 'Submitted' },
  under_verification: {
    tone: 'info',
    icon: ShieldCheck,
    label: 'Under Verification',
  },
  under_review: { tone: 'info', icon: Clock, label: 'Under Review' },
  pending: { tone: 'warning', icon: Clock, label: 'Pending' },
  additional_information_required: {
    tone: 'warning',
    icon: AlertTriangle,
    label: 'Additional Information Required',
  },
  clarification_required: {
    tone: 'warning',
    icon: AlertTriangle,
    label: 'Action Required',
  },
  rejected: { tone: 'danger', icon: XCircle, label: 'Rejected' },
  cancelled: { tone: 'neutral', icon: XCircle, label: 'Cancelled' },
};

/**
 * Accessible status pill pairing color, icon, and text label.
 */
export default function StatusBadge({ status = 'submitted', label }) {
  const key = String(status).trim().toLowerCase().replace(/\s+/g, '_');
  const config = STATUS_MAP[key] || {
    tone: 'neutral',
    icon: Info,
    label: status,
  };
  const Icon = config.icon;

  return (
    <span className={`badge badge-${config.tone}`}>
      <Icon size={14} aria-hidden="true" />
      <span>{label || config.label}</span>
    </span>
  );
}
