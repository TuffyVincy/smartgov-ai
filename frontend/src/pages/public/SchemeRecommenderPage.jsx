import { useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Info,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/authConfig';
import { apiRequest } from '../../services/apiClient';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';

export default function SchemeRecommenderPage() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    age: '',
    ageRange: '',
    annualIncome: user?.profile?.annualIncome || '',
    incomeRange: '',
    occupation: user?.profile?.occupation || '',
    isStudent: user?.profile?.occupation === 'Student' ? 'yes' : '',
    location: '',
    category: user?.profile?.category || '',
    gender: user?.profile?.gender || '',
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        age: form.age !== '' ? Number(form.age) : undefined,
        ageRange: form.age === '' ? form.ageRange || undefined : undefined,
        annualIncome:
          form.annualIncome !== '' ? Number(form.annualIncome) : undefined,
        incomeRange:
          form.annualIncome === '' ? form.incomeRange || undefined : undefined,
        occupation: form.occupation || undefined,
        isStudent: form.isStudent || undefined,
        location: form.location || undefined,
        category: form.category || undefined,
        gender: form.gender || undefined,
      };

      const res = await apiRequest('/recommendations/schemes', {
        method: 'POST',
        body: payload,
      });
      setResult(res.data);
    } catch (err) {
      setError(
        err.message ||
          'Could not connect to the recommendation backend (http://localhost:5000).'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page-section stack-lg">
      <PageHeader
        title="AI Scheme Recommendation Engine"
        subtitle="Provide your eligibility attributes (partial inputs allowed) to rank potentially relevant government schemes."
        breadcrumbs={[
          { label: 'Home', to: '/home' },
          { label: 'Schemes', to: '/schemes' },
          { label: 'AI Scheme Recommender' },
        ]}
      />

      <div className="detail-layout">
        {/* Input Form */}
        <Card title="Citizen Eligibility Profile Inputs">
          <form onSubmit={handleSubmit} className="stack-md" style={{ marginTop: '1rem' }}>
            <div className="grid-2">
              <div className="form-field">
                <label htmlFor="rec-age" className="form-label">Exact Age (Optional)</label>
                <input
                  id="rec-age"
                  type="number"
                  min="0"
                  max="120"
                  className="form-input"
                  value={form.age}
                  onChange={(e) => handleChange('age', e.target.value)}
                  placeholder="e.g., 20"
                />
              </div>

              <div className="form-field">
                <label htmlFor="rec-agerange" className="form-label">Or Age Range</label>
                <select
                  id="rec-agerange"
                  className="form-select"
                  value={form.ageRange}
                  onChange={(e) => handleChange('ageRange', e.target.value)}
                  disabled={form.age !== ''}
                >
                  <option value="">Not specified</option>
                  <option value="under-18">Under 18</option>
                  <option value="18-25">18 – 25 years</option>
                  <option value="26-40">26 – 40 years</option>
                  <option value="41-59">41 – 59 years</option>
                  <option value="60+">60+ years</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="rec-income" className="form-label">Annual Income ₹ (Optional)</label>
                <input
                  id="rec-income"
                  type="number"
                  min="0"
                  className="form-input"
                  value={form.annualIncome}
                  onChange={(e) => handleChange('annualIncome', e.target.value)}
                  placeholder="e.g., 180000"
                />
              </div>

              <div className="form-field">
                <label htmlFor="rec-incomerange" className="form-label">Or Income Range</label>
                <select
                  id="rec-incomerange"
                  className="form-select"
                  value={form.incomeRange}
                  onChange={(e) => handleChange('incomeRange', e.target.value)}
                  disabled={form.annualIncome !== ''}
                >
                  <option value="">Not specified</option>
                  <option value="under-1.5L">Under ₹1.5 Lakh</option>
                  <option value="1.5L-3L">₹1.5 Lakh – ₹3 Lakh</option>
                  <option value="3L-6L">₹3 Lakh – ₹6 Lakh</option>
                  <option value="above-6L">Above ₹6 Lakh</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="rec-occ" className="form-label">Occupation</label>
                <select
                  id="rec-occ"
                  className="form-select"
                  value={form.occupation}
                  onChange={(e) => handleChange('occupation', e.target.value)}
                >
                  <option value="">Not specified</option>
                  <option value="Student">Student</option>
                  <option value="Farmer">Farmer</option>
                  <option value="Salaried">Salaried</option>
                  <option value="Self-Employed">Self-Employed</option>
                  <option value="Unemployed">Unemployed / Jobseeker</option>
                  <option value="Retired">Retired</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="rec-student" className="form-label">Currently a Student?</label>
                <select
                  id="rec-student"
                  className="form-select"
                  value={form.isStudent}
                  onChange={(e) => handleChange('isStudent', e.target.value)}
                >
                  <option value="">Not specified</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="rec-loc" className="form-label">Location Type</label>
                <select
                  id="rec-loc"
                  className="form-select"
                  value={form.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                >
                  <option value="">Not specified</option>
                  <option value="Urban">Urban / City</option>
                  <option value="Rural">Rural / Village</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="rec-gender" className="form-label">Gender (Optional)</label>
                <select
                  id="rec-gender"
                  className="form-select"
                  value={form.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                >
                  <option value="">Not specified</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <Button type="submit" variant="primary" disabled={loading}>
              <Sparkles size={16} aria-hidden="true" />
              <span>{loading ? 'Analyzing Rules...' : 'Find Recommended Schemes'}</span>
            </Button>
          </form>
        </Card>

        {/* Scoring Explanation */}
        <aside className="stack-md">
          <Card title="How Recommendations Are Ranked">
            <ul className="info-list" style={{ fontSize: '0.86rem' }}>
              <li><strong>Weighted Match Score:</strong> Income (30), Age (20), Student Status (20), Occupation (15), Location (10), Demographic (5).</li>
              <li><strong>Hard Constraints:</strong> Exceeding income limits or falling outside age brackets excludes ineligible schemes.</li>
              <li><strong>Missing Info Handling:</strong> Blank fields do not falsely pass or disqualify; they lower confidence and highlight what to verify.</li>
            </ul>
          </Card>

          <div className="alert-banner alert-info" role="note">
            <Info size={18} aria-hidden="true" />
            <span>
              Recommendations are informational only and never guarantee official approval.
            </span>
          </div>
        </aside>
      </div>

      {error && (
        <div className="alert-banner alert-danger" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Results Section */}
      {result && (
        <section className="stack-md" aria-live="polite">
          <div className="alert-banner alert-warning" role="note">
            <Info size={18} aria-hidden="true" />
            <span>{result.disclaimer}</span>
          </div>

          <h2 className="section-title">
            Recommended Schemes ({result.recommendedCount} of {result.totalEvaluated} evaluated)
          </h2>

          {result.recommendations.length > 0 ? (
            <div className="grid-2">
              {result.recommendations.map((rec, index) => (
                <Card key={rec.schemeId} className="portal-card">
                  <div className="stack-sm">
                    <div className="card-meta-row">
                      <StatusBadge
                        status={rec.matchScore >= 75 ? 'approved' : 'pending'}
                        label={`#${index + 1} • ${rec.matchScore}% Match`}
                      />
                      <span className="badge badge-info">
                        Confidence: {rec.confidence}%
                      </span>
                    </div>

                    <h3 className="card-title" style={{ marginTop: '0.25rem' }}>
                      {rec.title}
                    </h3>
                    <span
                      style={{
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        color: 'var(--color-green)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                      }}
                    >
                      <Award size={15} aria-hidden="true" />
                      {rec.benefit} • {rec.matchLabel}
                    </span>
                    <p className="card-muted">{rec.summary}</p>

                    {rec.matchedReasons.length > 0 && (
                      <div style={{ marginTop: '0.35rem' }}>
                        <strong style={{ fontSize: '0.82rem' }}>Why recommended:</strong>
                        <ul className="info-list" style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>
                          {rec.matchedReasons.map((reason) => (
                            <li key={reason}>
                              <CheckCircle2
                                size={13}
                                style={{ color: 'var(--color-green)', display: 'inline', marginRight: '0.3rem' }}
                                aria-hidden="true"
                              />
                              {reason}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {rec.missingAttributes.length > 0 && (
                      <div className="alert-banner alert-warning" style={{ fontSize: '0.8rem', padding: '0.55rem 0.75rem' }}>
                        <span>
                          <strong>Missing info to confirm:</strong>{' '}
                          {rec.missingAttributes.join(', ')}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="card-actions-row">
                    <Button to={rec.url} variant="primary" size="sm">
                      View Scheme Details
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No matching schemes found"
              description="Based on your current criteria, none of the active schemes matched. Try adjusting or clearing restrictive filters."
            />
          )}
        </section>
      )}
    </div>
  );
}
