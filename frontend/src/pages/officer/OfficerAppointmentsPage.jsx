import { useAuth } from '../../context/authConfig';
import { usePortal } from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';

export default function OfficerAppointmentsPage() {
  const { user } = useAuth();
  const { appointments, updateAppointmentStatus } = usePortal();
  const officerDept = user?.department || 'Revenue Department';

  const deptAppointments = appointments.filter(
    (a) => a.department === officerDept
  );

  return (
    <div className="stack-lg">
      <PageHeader
        title="Department Appointments"
        subtitle={`Counter verification schedule for ${officerDept}.`}
        breadcrumbs={[
          { label: 'Officer Portal', to: '/officer/dashboard' },
          { label: 'Appointments' },
        ]}
      />

      {deptAppointments.length > 0 ? (
        <Card>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Citizen</th>
                  <th>Date & Slot</th>
                  <th>Purpose</th>
                  <th>Status</th>
                  <th>Counter Action</th>
                </tr>
              </thead>
              <tbody>
                {deptAppointments.map((apt) => (
                  <tr key={apt.id}>
                    <td><strong>{apt.id}</strong></td>
                    <td>{apt.citizenName}</td>
                    <td>
                      {apt.date}
                      <div className="card-muted" style={{ fontSize: '0.78rem' }}>
                        {apt.timeSlot}
                      </div>
                    </td>
                    <td>{apt.purpose}</td>
                    <td><StatusBadge status={apt.status} /></td>
                    <td>
                      {apt.status === 'Booked' ? (
                        <div className="nav-actions">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              updateAppointmentStatus(apt.id, 'Completed')
                            }
                          >
                            Mark Completed
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              updateAppointmentStatus(apt.id, 'Cancelled')
                            }
                          >
                            No-Show
                          </Button>
                        </div>
                      ) : (
                        <span className="card-muted" style={{ fontSize: '0.82rem' }}>
                          Closed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState
          title="No appointments scheduled"
          description={`No counter bookings exist for ${officerDept}.`}
        />
      )}
    </div>
  );
}
