import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Upload } from 'lucide-react';
import { useAuth } from '../../context/authConfig';
import { usePortal } from '../../context/portalConfig';
import {
  ALLOWED_EXTENSIONS_LABEL,
  validateUploadFile,
} from '../../utils/fileValidation';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

export default function ApplyServicePage() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { services, vaultDocuments, settings, submitApplication } = usePortal();

  const activeServices = services.filter((s) => s.isActive !== false);
  const initialService =
    activeServices.find((s) => s.id === serviceId) || activeServices[0];

  const [selectedServiceId, setSelectedServiceId] = useState(initialService.id);
  const service =
    activeServices.find((s) => s.id === selectedServiceId) || activeServices[0];

  const [formValues, setFormValues] = useState({});
  const [uploads, setUploads] = useState({});
  const [declared, setDeclared] = useState(false);
  const [errors, setErrors] = useState({});

  const maxMb = settings.maxUploadMb || 5;

  const handleServiceChange = (newId) => {
    setSelectedServiceId(newId);
    setFormValues({});
    setUploads({});
    setErrors({});
  };

  const handleFieldChange = (name, value) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (docType, file) => {
    if (!file) return;
    const check = validateUploadFile(file, maxMb);
    if (!check.valid) {
      setErrors((prev) => ({ ...prev, [docType]: check.error }));
      return;
    }

    setUploads((prev) => ({
      ...prev,
      [docType]: {
        type: docType,
        fileName: check.fileName,
        size: check.size,
      },
    }));
    setErrors((prev) => ({ ...prev, [docType]: '' }));
  };

  const handleVaultSelect = (docType, vaultId) => {
    if (!vaultId) {
      setUploads((prev) => {
        const copy = { ...prev };
        delete copy[docType];
        return copy;
      });
      return;
    }
    const found = vaultDocuments.find((d) => d.id === vaultId);
    if (!found) return;
    setUploads((prev) => ({
      ...prev,
      [docType]: {
        type: docType,
        fileName: found.fileName,
        size: found.size,
        fromVaultId: found.id,
        vaultStatus: found.status,
      },
    }));
    setErrors((prev) => ({ ...prev, [docType]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    service.formFields.forEach((field) => {
      const val = (formValues[field.name] || '').toString().trim();
      if (field.required && !val) {
        nextErrors[field.name] = `${field.label} is required.`;
      }
    });

    service.requiredDocuments.forEach((docType) => {
      if (!uploads[docType]) {
        nextErrors[docType] = `Please upload or select ${docType}.`;
      }
    });

    if (!declared) {
      nextErrors.declaration =
        'Please confirm that all submitted details and documents are genuine.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const created = await submitApplication({
      service,
      citizen: user,
      formData: formValues,
      uploadedDocs: Object.values(uploads),
    });

    navigate(`/citizen/applications/${created.id}`, {
      state: { justSubmitted: true },
    });
  };

  return (
    <div className="stack-lg">
      <PageHeader
        title={`Apply: ${service.title}`}
        subtitle={`${service.department} • SLA: ${service.sla} • Fee: ${service.fee}`}
        breadcrumbs={[
          { label: 'Citizen Portal', to: '/citizen/dashboard' },
          { label: 'Services', to: '/services' },
          { label: 'Apply' },
        ]}
      />

      <form onSubmit={handleSubmit} className="detail-layout" noValidate>
        <div className="stack-lg">
          <Card title="1. Selected Service & Applicant Details">
            <div className="grid-2" style={{ marginTop: '1rem' }}>
              <div className="form-field">
                <label htmlFor="apply-service-select" className="form-label">
                  Government Service
                </label>
                <select
                  id="apply-service-select"
                  className="form-select"
                  value={selectedServiceId}
                  onChange={(e) => handleServiceChange(e.target.value)}
                >
                  {activeServices.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title} ({item.department})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="apply-citizen-name" className="form-label">
                  Applicant Name (Pre-filled)
                </label>
                <input
                  id="apply-citizen-name"
                  className="form-input"
                  value={user?.fullName || ''}
                  disabled
                />
              </div>

              <div className="form-field">
                <label htmlFor="apply-citizen-email" className="form-label">
                  Registered Email
                </label>
                <input
                  id="apply-citizen-email"
                  className="form-input"
                  value={user?.email || ''}
                  disabled
                />
              </div>

              <div className="form-field">
                <label htmlFor="apply-citizen-phone" className="form-label">
                  Mobile Number
                </label>
                <input
                  id="apply-citizen-phone"
                  className="form-input"
                  value={user?.phone || ''}
                  disabled
                />
              </div>
            </div>
          </Card>

          <Card title={`2. ${service.title} — Specific Details`}>
            <div className="grid-2" style={{ marginTop: '1rem' }}>
              {service.formFields.map((field) => (
                <div key={field.name} className="form-field">
                  <label htmlFor={`field-${field.name}`} className="form-label">
                    {field.label} {field.required && '*'}
                  </label>

                  {field.type === 'select' ? (
                    <select
                      id={`field-${field.name}`}
                      className={`form-select ${errors[field.name] ? 'form-input-error' : ''}`}
                      value={formValues[field.name] || ''}
                      onChange={(e) =>
                        handleFieldChange(field.name, e.target.value)
                      }
                    >
                      <option value="">Select an option</option>
                      {field.options?.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={`field-${field.name}`}
                      type={field.type}
                      className={`form-input ${errors[field.name] ? 'form-input-error' : ''}`}
                      value={formValues[field.name] || ''}
                      placeholder={field.placeholder || ''}
                      onChange={(e) =>
                        handleFieldChange(field.name, e.target.value)
                      }
                    />
                  )}

                  {errors[field.name] && (
                    <span className="form-error">{errors[field.name]}</span>
                  )}
                </div>
              ))}
            </div>
          </Card>

          <Card
            title="3. Required Document Uploads"
            subtitle={`Select an existing document from your Vault or upload a new ${ALLOWED_EXTENSIONS_LABEL} file (max ${maxMb} MB).`}
          >
            <div className="stack-md" style={{ marginTop: '1rem' }}>
              {service.requiredDocuments.map((docType) => {
                const uploaded = uploads[docType];
                return (
                  <div key={docType} className="stack-sm">
                    <div className="upload-box">
                      <div className="stack-sm" style={{ flex: '1 1 240px' }}>
                        <strong style={{ fontSize: '0.92rem' }}>
                          {docType} *
                        </strong>
                        {uploaded ? (
                          <span
                            style={{
                              fontSize: '0.82rem',
                              color: 'var(--color-green)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.3rem',
                            }}
                          >
                            <CheckCircle2 size={14} aria-hidden="true" />
                            {uploaded.fileName} ({uploaded.size})
                            {uploaded.fromVaultId ? ' • From Vault' : ''}
                          </span>
                        ) : (
                          <span className="card-muted" style={{ fontSize: '0.8rem' }}>
                            Choose from Vault or upload a new scan
                          </span>
                        )}
                      </div>

                      <div className="nav-actions" style={{ flexWrap: 'wrap' }}>
                        <select
                          className="form-select"
                          style={{ width: 'auto', minHeight: '36px', fontSize: '0.84rem' }}
                          value={uploaded?.fromVaultId || ''}
                          onChange={(e) =>
                            handleVaultSelect(docType, e.target.value)
                          }
                          aria-label={`Select saved document for ${docType}`}
                        >
                          <option value="">Select from Vault...</option>
                          {vaultDocuments
                            .filter((d) => d.status !== 'Rejected')
                            .map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.title} ({d.category})
                              </option>
                            ))}
                        </select>

                        <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                          <Upload size={15} aria-hidden="true" />
                          <span>{uploaded ? 'Replace File' : 'Upload New'}</span>
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            style={{ display: 'none' }}
                            onChange={(e) =>
                              handleFileChange(docType, e.target.files?.[0])
                            }
                          />
                        </label>
                      </div>
                    </div>
                    {errors[docType] && (
                      <span className="form-error">{errors[docType]}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <aside className="detail-sidebar">
          <Card title="4. Review & Submit">
            <div className="stack-md" style={{ marginTop: '0.85rem' }}>
              <p className="card-muted" style={{ fontSize: '0.88rem' }}>
                Submitting creates a unique Application Reference Number and starts
                real-time tracking in your Citizen Dashboard.
              </p>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.5rem',
                  fontSize: '0.86rem',
                }}
              >
                <input
                  type="checkbox"
                  checked={declared}
                  onChange={(e) => {
                    setDeclared(e.target.checked);
                    setErrors((prev) => ({ ...prev, declaration: '' }));
                  }}
                />
                <span>
                  I declare that the information and documents provided are true and
                  accurate.
                </span>
              </label>

              {errors.declaration && (
                <span
                  className="form-error"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                >
                  <AlertCircle size={14} aria-hidden="true" />
                  {errors.declaration}
                </span>
              )}

              <Button type="submit" variant="primary">
                Submit Application
              </Button>
            </div>
          </Card>
        </aside>
      </form>
    </div>
  );
}
