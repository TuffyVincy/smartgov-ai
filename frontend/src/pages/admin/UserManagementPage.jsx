import { useMemo, useState } from 'react';
import { CheckCircle2, UserPlus } from 'lucide-react';
import { usePortal } from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';

const ROLE_TABS = ['All', 'citizen', 'officer', 'admin'];
const DEPARTMENTS = [
  'Revenue Department',
  'Municipal Administration',
  'Transport Department (RTO)',
  'Higher Education Department',
  'Social Welfare Department',
];

export default function UserManagementPage() {
  const { users, createOfficerAccount, toggleUserActive } = usePortal();
  const [roleTab, setRoleTab] = useState('All');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    department: DEPARTMENTS[0],
  });
  const [createdMsg, setCreatedMsg] = useState('');

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = roleTab === 'All' || u.role === roleTab;
      const matchesQuery =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [users, roleTab, search]);

  const handleCreateOfficer = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim()) return;
    const created = createOfficerAccount(form);
    setCreatedMsg(
      `Officer account ${created.id} (${created.fullName}) created for ${created.department}.`
    );
    setForm({
      fullName: '',
      email: '',
      phone: '',
      department: DEPARTMENTS[0],
    });
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="User & Officer Management"
        subtitle="Manage citizen accounts, provision department officers, and control account status."
        breadcrumbs={[
          { label: 'Admin Portal', to: '/admin/dashboard' },
          { label: 'Users & Officers' },
        ]}
      />

      {createdMsg && (
        <div className="alert-banner alert-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{createdMsg}</span>
        </div>
      )}

      <Card title="Provision New Government Officer">
        <form onSubmit={handleCreateOfficer} className="grid-4" style={{ marginTop: '1rem', alignItems: 'end' }}>
          <div className="form-field">
            <label htmlFor="off-name" className="form-label">Officer Name *</label>
            <input
              id="off-name"
              className="form-input"
              value={form.fullName}
              onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
              placeholder="Full name"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="off-email" className="form-label">Official Email *</label>
            <input
              id="off-email"
              type="email"
              className="form-input"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="officer@dept.gov"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="off-dept" className="form-label">Assigned Department *</label>
            <select
              id="off-dept"
              className="form-select"
              value={form.department}
              onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <Button type="submit" variant="primary">
            <UserPlus size={16} aria-hidden="true" />
            <span>Add Officer</span>
          </Button>
        </form>
      </Card>

      <Card>
        <div className="search-filter-row" style={{ justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div className="pill-bar" role="tablist">
            {ROLE_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={roleTab === tab}
                className={`filter-pill ${roleTab === tab ? 'active' : ''}`}
                onClick={() => setRoleTab(tab)}
              >
                {tab === 'All' ? 'All Users' : tab.toUpperCase()}
              </button>
            ))}
          </div>

          <input
            type="search"
            className="form-input"
            style={{ width: '260px' }}
            placeholder="Search name, email, department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.id}</strong></td>
                  <td>{u.fullName}</td>
                  <td>{u.email}</td>
                  <td>
                    <StatusBadge
                      status={u.role === 'admin' ? 'approved' : u.role === 'officer' ? 'pending' : 'info'}
                      label={u.role.toUpperCase()}
                    />
                  </td>
                  <td>{u.department}</td>
                  <td>
                    <StatusBadge
                      status={u.isActive ? 'active' : 'rejected'}
                      label={u.isActive ? 'Active' : 'Suspended'}
                    />
                  </td>
                  <td>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={u.role === 'admin'}
                      onClick={() => toggleUserActive(u.id)}
                    >
                      {u.isActive ? 'Suspend' : 'Activate'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
