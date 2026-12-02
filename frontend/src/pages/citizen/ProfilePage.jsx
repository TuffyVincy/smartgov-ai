import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/authConfig';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    dob: user?.profile?.dob || '',
    gender: user?.profile?.gender || 'Female',
    annualIncome: user?.profile?.annualIncome || '',
    occupation: user?.profile?.occupation || '',
    education: user?.profile?.education || '',
    category: user?.profile?.category || 'General',
    state: user?.profile?.state || '',
    district: user?.profile?.district || '',
    address: user?.profile?.address || '',
  });

  const handleChange = (field, value) => {
    setSaved(false);
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfile({
      fullName: form.fullName,
      phone: form.phone,
      profile: {
        dob: form.dob,
        gender: form.gender,
        annualIncome: form.annualIncome,
        occupation: form.occupation,
        education: form.education,
        category: form.category,
        state: form.state,
        district: form.district,
        address: form.address,
      },
    });
    setSaved(true);
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title="My Citizen Profile"
        subtitle="Profile fields pre-fill service applications and power AI scheme eligibility matching."
        breadcrumbs={[
          { label: 'Citizen Portal', to: '/citizen/dashboard' },
          { label: 'My Profile' },
        ]}
      />

      {saved && (
        <div className="alert-banner alert-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Citizen profile updated successfully.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="stack-lg">
        <Card title="Personal & Contact Information">
          <div className="grid-2" style={{ marginTop: '1rem' }}>
            <div className="form-field">
              <label htmlFor="prof-name" className="form-label">Full Name</label>
              <input
                id="prof-name"
                className="form-input"
                value={form.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="prof-email" className="form-label">Email Address</label>
              <input
                id="prof-email"
                className="form-input"
                value={user?.email || ''}
                disabled
              />
            </div>

            <div className="form-field">
              <label htmlFor="prof-phone" className="form-label">Mobile Number</label>
              <input
                id="prof-phone"
                className="form-input"
                value={form.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prof-dob" className="form-label">Date of Birth</label>
              <input
                id="prof-dob"
                type="date"
                className="form-input"
                value={form.dob}
                onChange={(e) => handleChange('dob', e.target.value)}
              />
            </div>
          </div>
        </Card>

        <Card title="Socio-Economic & Eligibility Profile">
          <div className="grid-3" style={{ marginTop: '1rem' }}>
            <div className="form-field">
              <label htmlFor="prof-income" className="form-label">Annual Household Income (₹)</label>
              <input
                id="prof-income"
                type="number"
                className="form-input"
                value={form.annualIncome}
                onChange={(e) => handleChange('annualIncome', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prof-occ" className="form-label">Occupation</label>
              <input
                id="prof-occ"
                className="form-input"
                value={form.occupation}
                onChange={(e) => handleChange('occupation', e.target.value)}
                placeholder="Student / Farmer / Salaried"
              />
            </div>

            <div className="form-field">
              <label htmlFor="prof-cat" className="form-label">Category</label>
              <select
                id="prof-cat"
                className="form-select"
                value={form.category}
                onChange={(e) => handleChange('category', e.target.value)}
              >
                <option value="General">General</option>
                <option value="OBC">OBC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="EWS">EWS</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="prof-edu" className="form-label">Education Level</label>
              <input
                id="prof-edu"
                className="form-input"
                value={form.education}
                onChange={(e) => handleChange('education', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prof-state" className="form-label">State</label>
              <input
                id="prof-state"
                className="form-input"
                value={form.state}
                onChange={(e) => handleChange('state', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prof-district" className="form-label">District</label>
              <input
                id="prof-district"
                className="form-input"
                value={form.district}
                onChange={(e) => handleChange('district', e.target.value)}
              />
            </div>
          </div>

          <div className="form-field" style={{ marginTop: '1rem' }}>
            <label htmlFor="prof-address" className="form-label">Residential Address</label>
            <textarea
              id="prof-address"
              className="form-textarea"
              value={form.address}
              onChange={(e) => handleChange('address', e.target.value)}
            />
          </div>

          <div style={{ marginTop: '1.25rem' }}>
            <Button type="submit" variant="primary">
              Save Profile Changes
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
