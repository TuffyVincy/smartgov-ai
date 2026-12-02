import { useMemo, useState } from 'react';
import {
  APPLICATION_STATUSES,
  usePortal,
} from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';

const STATUS_FILTERS = ['All', ...APPLICATION_STATUSES];

export default function MyApplicationsPage() {
  const { applications } = usePortal();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesStatus =
        statusFilter === 'All' || app.status === statusFilter;
      const matchesQuery =
        !q ||
        app.id.toLowerCase().includes(q) ||
        app.serviceTitle.toLowerCase().includes(q) ||
        app.department.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [applications, search, statusFilter]);

  const handleReset = () => {
    setSearch('');
    setStatusFilter('All');
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="My Applications"
        subtitle="Track submitted service records across all verification and review stages."
        breadcrumbs={[
          { label: 'Citizen Portal', to: '/citizen/dashboard' },
          { label: 'My Applications' },
        ]}
        actions={
          <Button to="/services" variant="primary" size="sm">
            New Application
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by Application ID (e.g., SGV-2026-0104) or service..."
        categories={STATUS_FILTERS}
        activeCategory={statusFilter}
        onCategoryChange={setStatusFilter}
        resultCount={filteredApps.length}
        onReset={handleReset}
      />

      {filteredApps.length > 0 ? (
        <Card>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Application ID</th>
                  <th>Service</th>
                  <th>Department</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <strong style={{ fontVariantNumeric: 'tabular-nums' }}>
                        {app.id}
                      </strong>
                    </td>
                    <td>{app.serviceTitle}</td>
                    <td>{app.department}</td>
                    <td style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {app.submittedDate}
                    </td>
                    <td>
                      <StatusBadge status={app.status} />
                    </td>
                    <td>
                      <Button
                        to={`/citizen/applications/${app.id}`}
                        variant="secondary"
                        size="sm"
                      >
                        Track Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState
          title="No applications match your filters"
          description="Clear search filters or apply for a new government service."
          action={
            <Button variant="primary" size="sm" onClick={handleReset}>
              Reset Filters
            </Button>
          }
        />
      )}
    </div>
  );
}
