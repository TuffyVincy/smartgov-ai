import { Download } from 'lucide-react';
import { usePortal } from '../../context/portalConfig';
import { downloadCsvReport } from '../../utils/fileValidation';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

export default function AdminReportsPage() {
  const { applications, services, appointments } = usePortal();

  const exportApplicationsCsv = () => {
    downloadCsvReport(
      'smartgov-applications-report.csv',
      ['Application ID', 'Citizen', 'Service', 'Department', 'Submitted', 'Status'],
      applications.map((a) => [
        a.id,
        a.citizenName || 'Citizen',
        a.serviceTitle,
        a.department,
        a.submittedDate,
        a.status,
      ])
    );
  };

  const exportServicesCsv = () => {
    downloadCsvReport(
      'smartgov-services-report.csv',
      ['Service ID', 'Title', 'Category', 'Department', 'SLA', 'Fee', 'Active'],
      services.map((s) => [
        s.id,
        s.title,
        s.category,
        s.department,
        s.sla,
        s.fee,
        s.isActive !== false ? 'Yes' : 'No',
      ])
    );
  };

  const exportAppointmentsCsv = () => {
    downloadCsvReport(
      'smartgov-appointments-report.csv',
      ['Booking ID', 'Citizen', 'Office', 'Department', 'Date', 'Time Slot', 'Status'],
      appointments.map((apt) => [
        apt.id,
        apt.citizenName,
        apt.officeName,
        apt.department,
        apt.date,
        apt.timeSlot,
        apt.status,
      ])
    );
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="Governance Reports"
        subtitle="Generate and download structured CSV exports for departmental audits and reviews."
        breadcrumbs={[
          { label: 'Admin Portal', to: '/admin/dashboard' },
          { label: 'Reports' },
        ]}
      />

      <div className="grid-3">
        <Card
          title="Applications Summary Report"
          subtitle={`Includes ${applications.length} application records, departments, and current statuses.`}
          className="portal-card"
        >
          <div className="card-actions-row">
            <Button variant="primary" size="sm" onClick={exportApplicationsCsv}>
              <Download size={15} aria-hidden="true" />
              <span>Export CSV</span>
            </Button>
          </div>
        </Card>

        <Card
          title="Services Catalog Report"
          subtitle={`Includes ${services.length} configured services, SLA targets, and fee schedules.`}
          className="portal-card"
        >
          <div className="card-actions-row">
            <Button variant="primary" size="sm" onClick={exportServicesCsv}>
              <Download size={15} aria-hidden="true" />
              <span>Export CSV</span>
            </Button>
          </div>
        </Card>

        <Card
          title="Appointments & Counter Report"
          subtitle={`Includes ${appointments.length} office slot bookings and completion statuses.`}
          className="portal-card"
        >
          <div className="card-actions-row">
            <Button variant="primary" size="sm" onClick={exportAppointmentsCsv}>
              <Download size={15} aria-hidden="true" />
              <span>Export CSV</span>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
