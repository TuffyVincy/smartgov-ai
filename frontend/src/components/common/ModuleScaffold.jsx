import PageHeader from './PageHeader';
import Card from './Card';
import StatusBadge from './StatusBadge';

/**
 * Clean Phase 2 scaffold for upcoming feature pages without duplicating layout markup.
 */
export default function ModuleScaffold({
  title,
  subtitle,
  breadcrumbs,
  actions,
  status = 'active',
  statusLabel = 'UI Shell Ready',
  sections = [],
}) {
  return (
    <div className="stack-lg">
      <PageHeader
        title={title}
        subtitle={subtitle}
        breadcrumbs={breadcrumbs}
        actions={actions}
      />

      <div className="grid-2">
        {sections.map((section) => (
          <Card
            key={section.title}
            title={section.title}
            subtitle={section.description}
          >
            <div style={{ marginTop: '0.85rem' }}>
              <StatusBadge status={status} label={statusLabel} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
