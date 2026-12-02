import { useMemo, useState } from 'react';
import {
  APPLICATION_STATUSES,
  usePortal,
} from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';

export default function AdminApplicationsPage() {
  const { applications } = usePortal();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('All');

  const departments = useMemo(
    () => ['All', ...Array.from(new Set(applications.map((a) => a.department)))],
    [applications]
  );

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesStatus =
        statusFilter === 'All' || app.status === statusFilter;
      const matchesDept =
        departmentFilter === 'All' || app.department === departmentFilter;
      const matchesQuery =
        !q ||
        app.id.toLowerCase().includes(q) ||
        app.serviceTitle.toLowerCase().includes(q) ||
        (app.citizenName || '').toLowerCase().includes(q);
      return matchesStatus && matchesDept && matchesQuery;
    });
  }, [applications, search, statusFilter, departmentFilter]);

  return (
    <div className="stack-lg">
      <PageHeader
        title="Application Monitoring"
        subtitle="System-wide read-only oversight across every department and submission status."
        breadcrumbs={[
          { label: 'Admin Portal', to: '/admin/dashboard' },
          { label: 'Applications' },
        ]}
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by Reference ID, Citizen Name, or Service..."
        categories={['All', ...APPLICATION_STATUSES]}
        activeCategory={statusFilter}
        onCategoryChange={setStatusFilter}
        dropdownLabel="Department"
        dropdownValue={departmentFilter}
        dropdownOptions={departments}
        onDropdownChange={setDepartmentFilter}
        resultCount={filteredApps.length}
        onReset={() => {
          setSearch('');
          setStatusFilter('All');
          setDepartmentFilter('All');
        }}
      />

      {filteredApps.length > 0 ? (
        <Card>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ref ID</th>
                  <th>Citizen</th>
                  <th>Service</th>
                  <th>Department</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Latest Remark</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.map((app) => (
                  <tr key={app.id}>
                    <td><strong>{app.id}</strong></td>
                    <td>{app.citizenName || 'Citizen'}</td>
                    <td>{app.serviceTitle}</td>
                    <td>{app.department}</td>
                    <td>{app.submittedDate}</td>
                    <td><StatusBadge status={app.status} /></td>
                    <td style={{ maxWidth: '280px', fontSize: '0.84rem' }}>
                      {app.officerRemarks}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState
          title="No applications match filters"
          description="Clear search or department filters to view all portal submissions."
        />
      )}
    </div>
  );
}
