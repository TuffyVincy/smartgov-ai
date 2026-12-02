import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../../context/authConfig';
import {
  OFFICES_DATA,
  TIME_SLOTS,
  usePortal,
} from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';

const TODAY_ISO = new Date().toISOString().slice(0, 10);

export default function AppointmentsPage() {
  const { user } = useAuth();
  const {
    appointments,
    applications,
    settings,
    getSlotBookedCount,
    hasCitizenConflict,
    bookAppointment,
    cancelAppointment,
  } = usePortal();

  const [officeId, setOfficeId] = useState(OFFICES_DATA[0].id);
  const [date, setDate] = useState('2026-12-15');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [applicationId, setApplicationId] = useState('');
  const [purpose, setPurpose] = useState('');
  const [listTab, setListTab] = useState('Upcoming');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const selectedOffice =
    OFFICES_DATA.find((o) => o.id === officeId) || OFFICES_DATA[0];
  const slotCapacity = settings.slotCapacity || 3;

  const upcomingAppointments = useMemo(
    () => appointments.filter((a) => a.status === 'Booked'),
    [appointments]
  );
  const historyAppointments = useMemo(
    () => appointments.filter((a) => a.status !== 'Booked'),
    [appointments]
  );

  const visibleList =
    listTab === 'Upcoming' ? upcomingAppointments : historyAppointments;

  const handleBook = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    if (date < TODAY_ISO) {
      setFeedback({ type: 'danger', text: 'Please select today or a future date.' });
      return;
    }
    if (!purpose.trim()) {
      setFeedback({ type: 'danger', text: 'Please describe the purpose of your visit.' });
      return;
    }

    const result = await bookAppointment({
      office: selectedOffice,
      date,
      timeSlot,
      purpose: purpose.trim(),
      applicationId: applicationId || null,
      citizenName: user?.fullName,
    });

    if (result.error) {
      setFeedback({ type: 'danger', text: result.error });
      return;
    }

    setFeedback({
      type: 'success',
      text: `Appointment ${result.appointment.id} confirmed at ${selectedOffice.name} on ${date} (${timeSlot}).`,
    });
    setPurpose('');
  };

  const handleCancel = async (aptId) => {
    const res = await cancelAppointment(aptId);
    if (res.error) {
      setFeedback({ type: 'danger', text: res.error });
    } else {
      setFeedback({
        type: 'info',
        text: `Appointment ${aptId} has been cancelled and its slot released.`,
      });
    }
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="Appointment Booking"
        subtitle="Select an office, date, and available counter time slot with double-booking protection."
        breadcrumbs={[
          { label: 'Citizen Portal', to: '/citizen/dashboard' },
          { label: 'Appointments' },
        ]}
      />

      {feedback.text && (
        <div
          className={`alert-banner alert-${feedback.type || 'info'}`}
          role={feedback.type === 'danger' ? 'alert' : 'status'}
        >
          {feedback.type === 'danger' ? (
            <AlertCircle size={18} aria-hidden="true" />
          ) : (
            <CheckCircle2 size={18} aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="detail-layout">
        {/* Booking Form */}
        <Card title="Book Office Appointment">
          <form onSubmit={handleBook} className="stack-md" style={{ marginTop: '1rem' }}>
            <div className="form-field">
              <label htmlFor="apt-office" className="form-label">
                Select Government Office *
              </label>
              <select
                id="apt-office"
                className="form-select"
                value={officeId}
                onChange={(e) => setOfficeId(e.target.value)}
              >
                {OFFICES_DATA.map((office) => (
                  <option key={office.id} value={office.id}>
                    {office.name} ({office.department})
                  </option>
                ))}
              </select>
              <span
                className="form-hint"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
              >
                <MapPin size={13} aria-hidden="true" />
                {selectedOffice.address}
              </span>
            </div>

            <div className="grid-2">
              <div className="form-field">
                <label htmlFor="apt-date" className="form-label">
                  Select Date *
                </label>
                <input
                  id="apt-date"
                  type="date"
                  min={TODAY_ISO}
                  className="form-input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="apt-app" className="form-label">
                  Link Application (Optional)
                </label>
                <select
                  id="apt-app"
                  className="form-select"
                  value={applicationId}
                  onChange={(e) => setApplicationId(e.target.value)}
                >
                  <option value="">General Service Visit</option>
                  {applications.map((app) => (
                    <option key={app.id} value={app.id}>
                      {app.id} — {app.serviceTitle}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-field">
              <span className="form-label">
                Time Slot Availability (Max {slotCapacity} citizens / slot)
              </span>
              <div className="grid-2" style={{ gap: '0.6rem', marginTop: '0.25rem' }}>
                {TIME_SLOTS.map((slot) => {
                  const booked = getSlotBookedCount(selectedOffice.id, date, slot);
                  const remaining = Math.max(0, slotCapacity - booked);
                  const conflict = hasCitizenConflict(date, slot);
                  const disabled = remaining === 0 || conflict;
                  const isSelected = timeSlot === slot && !disabled;

                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={disabled}
                      className={`filter-pill ${isSelected ? 'active' : ''}`}
                      style={{
                        borderRadius: 'var(--radius-sm)',
                        padding: '0.55rem 0.75rem',
                        textAlign: 'left',
                        opacity: disabled ? 0.55 : 1,
                        cursor: disabled ? 'not-allowed' : 'pointer',
                      }}
                      onClick={() => setTimeSlot(slot)}
                    >
                      <strong style={{ display: 'block', fontSize: '0.84rem' }}>
                        {slot}
                      </strong>
                      <span style={{ fontSize: '0.75rem' }}>
                        {conflict
                          ? 'You already have a booking'
                          : remaining === 0
                            ? 'Slot Full'
                            : `${remaining} of ${slotCapacity} available`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="apt-purpose" className="form-label">
                Purpose of Visit *
              </label>
              <input
                id="apt-purpose"
                className="form-input"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="e.g., Original certificate verification / biometric capture"
                required
              />
            </div>

            <Button type="submit" variant="primary">
              <CalendarClock size={16} aria-hidden="true" />
              <span>Confirm Appointment</span>
            </Button>
          </form>
        </Card>

        {/* Upcoming & History List */}
        <div className="stack-md">
          <Card title="Cancellation & Slot Rules">
            <ul className="info-list" style={{ fontSize: '0.86rem' }}>
              <li>One citizen cannot book two overlapping slots on the same date and time.</li>
              <li>Only upcoming <strong>Booked</strong> appointments can be cancelled online.</li>
              <li>Cancelled slots are immediately released back to available capacity.</li>
            </ul>
          </Card>

          <Card>
            <div className="card-meta-row" style={{ marginBottom: '1rem' }}>
              <h2 className="card-title" style={{ margin: 0 }}>My Appointments</h2>
              <div className="pill-bar" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={listTab === 'Upcoming'}
                  className={`filter-pill ${listTab === 'Upcoming' ? 'active' : ''}`}
                  onClick={() => setListTab('Upcoming')}
                >
                  Upcoming ({upcomingAppointments.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={listTab === 'History'}
                  className={`filter-pill ${listTab === 'History' ? 'active' : ''}`}
                  onClick={() => setListTab('History')}
                >
                  History ({historyAppointments.length})
                </button>
              </div>
            </div>

            {visibleList.length > 0 ? (
              <div className="stack-sm">
                {visibleList.map((apt) => (
                  <div key={apt.id} className="notice-item stack-sm">
                    <div className="card-meta-row">
                      <strong>{apt.id} • {apt.department}</strong>
                      <StatusBadge status={apt.status} />
                    </div>
                    <span style={{ fontSize: '0.86rem', fontWeight: 500 }}>
                      {apt.officeName}
                    </span>
                    <span className="card-muted" style={{ fontSize: '0.82rem' }}>
                      {apt.date} • {apt.timeSlot}
                    </span>
                    <span className="card-muted" style={{ fontSize: '0.8rem' }}>
                      Purpose: {apt.purpose}
                      {apt.applicationId ? ` • Ref: ${apt.applicationId}` : ''}
                    </span>

                    {apt.status === 'Booked' && (
                      <div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCancel(apt.id)}
                        >
                          Cancel Appointment
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title={`No ${listTab.toLowerCase()} appointments`}
                description="Booked or completed office visits will appear here."
              />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
