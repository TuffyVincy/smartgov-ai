import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';

const STANDARD_STAGES = [
  'Submitted',
  'Under Verification',
  'Under Review',
  'Additional Information Required',
  'Approved',
];

/**
 * Displays the 6-stage e-governance application progress tracker and audit log.
 */
export default function StatusTimeline({ currentStatus, timeline = [] }) {
  const isRejected = currentStatus === 'Rejected';
  const stages = isRejected
    ? [
        'Submitted',
        'Under Verification',
        'Under Review',
        'Rejected',
      ]
    : currentStatus === 'Additional Information Required'
      ? STANDARD_STAGES
      : [
          'Submitted',
          'Under Verification',
          'Under Review',
          'Approved',
        ];

  const currentIdx = stages.indexOf(currentStatus);

  const getStepTone = (stage, idx) => {
    if (stage === 'Rejected' && currentStatus === 'Rejected') return 'danger';
    if (
      stage === 'Additional Information Required' &&
      currentStatus === 'Additional Information Required'
    ) {
      return 'warning';
    }
    if (idx < currentIdx || currentStatus === 'Approved') return 'done';
    if (idx === currentIdx) return 'current';
    return '';
  };

  const renderIcon = (tone) => {
    if (tone === 'done') return <CheckCircle2 size={15} aria-hidden="true" />;
    if (tone === 'warning') return <AlertTriangle size={15} aria-hidden="true" />;
    if (tone === 'danger') return <XCircle size={15} aria-hidden="true" />;
    return <Clock size={15} aria-hidden="true" />;
  };

  return (
    <div className="stack-lg">
      <div className="timeline" aria-label="Application status stages">
        {stages.map((stage, idx) => {
          const tone = getStepTone(stage, idx);
          const matchingLog = [...timeline]
            .reverse()
            .find((entry) => entry.status === stage);

          return (
            <div key={stage} className={`timeline-step ${tone}`}>
              <div className="timeline-dot">{renderIcon(tone)}</div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.94rem' }}>
                  {stage}
                </strong>
                {matchingLog ? (
                  <div className="card-muted" style={{ fontSize: '0.82rem' }}>
                    <span>{matchingLog.date}</span> •{' '}
                    <span>{matchingLog.actor}</span>
                    <div style={{ marginTop: '0.15rem' }}>{matchingLog.note}</div>
                  </div>
                ) : (
                  <span className="card-muted" style={{ fontSize: '0.8rem' }}>
                    Pending stage
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
