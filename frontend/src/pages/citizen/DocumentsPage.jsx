import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  DOCUMENT_CATEGORIES,
  usePortal,
} from '../../context/portalConfig';
import {
  ALLOWED_EXTENSIONS_LABEL,
  validateUploadFile,
} from '../../utils/fileValidation';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';

const STATUS_FILTERS = ['All', 'Verified', 'Pending', 'Rejected'];

export default function DocumentsPage() {
  const { vaultDocuments, settings, uploadVaultDocument, deleteVaultDocument } =
    usePortal();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(DOCUMENT_CATEGORIES[0]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const maxMb = settings.maxUploadMb || 5;

  const handleFilePick = (file) => {
    setUploadError('');
    setUploadSuccess('');
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const check = validateUploadFile(file, maxMb);
    if (!check.valid) {
      setSelectedFile(null);
      setUploadError(check.error);
      return;
    }
    setSelectedFile(check);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }
  };

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    setUploadError('');
    setUploadSuccess('');

    if (title.trim().length < 3) {
      setUploadError('Please enter a descriptive document title (min 3 characters).');
      return;
    }
    if (!selectedFile) {
      setUploadError(`Please select a valid ${ALLOWED_EXTENSIONS_LABEL} file.`);
      return;
    }

    const created = uploadVaultDocument({
      title,
      category,
      fileName: selectedFile.fileName,
      size: selectedFile.size,
    });

    setUploadSuccess(
      `"${created.title}" added to your Document Vault (${created.category}).`
    );
    setTitle('');
    setSelectedFile(null);
  };

  const visibleDocs = useMemo(() => {
    return vaultDocuments.filter((doc) => {
      const matchesStatus =
        statusFilter === 'All' || doc.status === statusFilter;
      const matchesCategory =
        categoryFilter === 'All' || doc.category === categoryFilter;
      return matchesStatus && matchesCategory;
    });
  }, [vaultDocuments, statusFilter, categoryFilter]);

  return (
    <div className="stack-lg">
      <PageHeader
        title="Document Management"
        subtitle="Upload, categorize, and manage verified documents for reuse across service applications."
        breadcrumbs={[
          { label: 'Citizen Portal', to: '/citizen/dashboard' },
          { label: 'Documents' },
        ]}
      />

      <div className="alert-banner alert-info" role="note">
        <ShieldAlert size={18} aria-hidden="true" />
        <span>
          <strong>Privacy Notice:</strong> Use masked/sample documents during
          development. Files are validated for type ({ALLOWED_EXTENSIONS_LABEL}) and
          size (max {maxMb} MB).
        </span>
      </div>

      {/* Upload New Document Card */}
      <Card title="Upload Document to Vault">
        {uploadError && (
          <div className="alert-banner alert-danger" style={{ marginTop: '0.75rem' }} role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{uploadError}</span>
          </div>
        )}
        {uploadSuccess && (
          <div className="alert-banner alert-success" style={{ marginTop: '0.75rem' }} role="status">
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>{uploadSuccess}</span>
          </div>
        )}

        <form onSubmit={handleUploadSubmit} className="stack-md" style={{ marginTop: '1rem' }}>
          <div className="grid-2">
            <div className="form-field">
              <label htmlFor="doc-title" className="form-label">
                Document Label *
              </label>
              <input
                id="doc-title"
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Masked Aadhaar Card or Bonafide Letter"
              />
            </div>

            <div className="form-field">
              <label htmlFor="doc-category" className="form-label">
                Document Category *
              </label>
              <select
                id="doc-category"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {DOCUMENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="upload-box">
            <div>
              <strong style={{ display: 'block', fontSize: '0.92rem' }}>
                {selectedFile
                  ? `${selectedFile.fileName} (${selectedFile.size})`
                  : `Choose ${ALLOWED_EXTENSIONS_LABEL} file (max ${maxMb} MB)`}
              </strong>
              <span className="card-muted" style={{ fontSize: '0.8rem' }}>
                Validated automatically before saving to your Document Vault.
              </span>
            </div>

            <div className="nav-actions">
              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={15} aria-hidden="true" />
                <span>Select File</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  style={{ display: 'none' }}
                  onChange={(e) => handleFilePick(e.target.files?.[0])}
                />
              </label>
              <Button type="submit" variant="primary" size="sm">
                Save to Vault
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {/* Filters */}
      <div className="card toolbar-card" style={{ marginBottom: 0 }}>
        <div className="search-filter-row" style={{ justifyContent: 'space-between' }}>
          <div className="pill-bar" role="tablist" aria-label="Filter documents by status">
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={statusFilter === status}
                className={`filter-pill ${statusFilter === status ? 'active' : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>

          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '210px' }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter documents by category"
          >
            <option value="All">Category: All</option>
            {DOCUMENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Vault Grid */}
      {visibleDocs.length > 0 ? (
        <div className="grid-3">
          {visibleDocs.map((doc) => (
            <Card key={doc.id} className="portal-card">
              <div className="stack-sm">
                <div className="card-meta-row">
                  <span className="badge badge-neutral">{doc.category}</span>
                  <StatusBadge status={doc.status} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '0.25rem' }}>
                  <FileText size={18} style={{ color: 'var(--color-primary)', flexShrink: 0 }} aria-hidden="true" />
                  <h2 className="card-title" style={{ margin: 0 }}>{doc.title}</h2>
                </div>

                <span className="card-muted" style={{ fontSize: '0.84rem' }}>
                  {doc.fileName} • {doc.size}
                </span>
                <span className="card-muted" style={{ fontSize: '0.78rem' }}>
                  Uploaded: {doc.uploadedAt}
                </span>
              </div>

              <div className="card-actions-row">
                <Button
                  to="/citizen/apply/income-certificate"
                  variant="secondary"
                  size="sm"
                >
                  Use in Application
                </Button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ marginLeft: 'auto', color: 'var(--color-danger)' }}
                  aria-label={`Remove ${doc.title}`}
                  onClick={() => deleteVaultDocument(doc.id)}
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No documents match your filter"
          description="Upload a sample document above or clear active filters."
        />
      )}
    </div>
  );
}
