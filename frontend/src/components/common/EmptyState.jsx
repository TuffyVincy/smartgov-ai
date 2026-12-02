import { Inbox } from 'lucide-react';

/**
 * Reusable empty-state placeholder for lists, tables, and search results.
 */
export default function EmptyState({
  icon: Icon = Inbox,
  title = 'No items found',
  description,
  action,
}) {
  return (
    <div className="empty-state" role="status">
      <div className="empty-state-icon">
        <Icon size={22} aria-hidden="true" />
      </div>
      <h2 className="card-title">{title}</h2>
      {description && <p className="card-muted">{description}</p>}
      {action && <div style={{ marginTop: '1rem' }}>{action}</div>}
    </div>
  );
}
