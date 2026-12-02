import { useState } from 'react';
import { Megaphone } from 'lucide-react';
import { usePortal } from '../../context/portalConfig';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import Button from '../common/Button';

const FILTER_TABS = ['All', 'Deadlines', 'New Schemes', 'Updates'];

/**
 * Filterable government announcements and notice board card.
 */
export default function AnnouncementsSection() {
  const { announcements } = usePortal();
  const [activeTab, setActiveTab] = useState('All');

  const visibleAnnouncements =
    activeTab === 'All'
      ? announcements
      : announcements.filter((item) => item.category === activeTab);

  return (
    <Card className="stack-md" aria-labelledby="announcements-heading">
      <div className="card-meta-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Megaphone
            size={20}
            style={{ color: 'var(--color-saffron)' }}
            aria-hidden="true"
          />
          <h2 id="announcements-heading" className="section-title" style={{ fontSize: '1.35rem' }}>
            Public Announcements
          </h2>
        </div>
        <span className="card-muted" style={{ fontSize: '0.82rem' }}>
          Updated Dec 2026
        </span>
      </div>

      <div
        style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}
        role="tablist"
        aria-label="Filter announcements"
      >
        {FILTER_TABS.map((tab) => (
          <Button
            key={tab}
            variant={activeTab === tab ? 'primary' : 'outline'}
            size="sm"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </Button>
        ))}
      </div>

      <div className="stack-sm">
        {visibleAnnouncements.map((notice) => (
          <article key={notice.id} className="notice-item stack-sm">
            <div className="card-meta-row">
              <StatusBadge status={notice.tone} label={notice.badge} />
              <time
                className="card-muted"
                style={{ fontSize: '0.8rem', fontVariantNumeric: 'tabular-nums' }}
              >
                {notice.date}
              </time>
            </div>
            <h3 className="card-title" style={{ fontSize: '0.98rem' }}>
              {notice.title}
            </h3>
            <p className="card-muted" style={{ fontSize: '0.88rem' }}>
              {notice.summary}
            </p>
          </article>
        ))}
      </div>
    </Card>
  );
}
