import { Search, X } from 'lucide-react';

/**
 * Reusable search input + category pill filters + optional secondary dropdown.
 */
export default function SearchFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  categories = [],
  activeCategory = 'All',
  onCategoryChange,
  dropdownLabel,
  dropdownValue,
  dropdownOptions = [],
  onDropdownChange,
  resultCount,
  onReset,
}) {
  const hasActiveFilter =
    Boolean(searchValue) ||
    activeCategory !== 'All' ||
    (dropdownValue && dropdownValue !== 'All');

  return (
    <div className="card toolbar-card">
      <div className="search-filter-row">
        <div className="input-with-icon">
          <Search
            size={18}
            style={{ color: 'var(--color-text-muted)', flexShrink: 0 }}
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
          />
          {searchValue && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ minHeight: '28px', padding: '0 0.35rem' }}
              aria-label="Clear search"
              onClick={() => onSearchChange('')}
            >
              <X size={15} />
            </button>
          )}
        </div>

        {dropdownOptions.length > 0 && (
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '210px' }}
            value={dropdownValue}
            onChange={(e) => onDropdownChange(e.target.value)}
            aria-label={dropdownLabel || 'Filter option'}
          >
            {dropdownOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'All' ? `${dropdownLabel}: All` : opt}
              </option>
            ))}
          </select>
        )}
      </div>

      {categories.length > 0 && (
        <div className="pill-bar" role="tablist" aria-label="Filter by category">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              className={`filter-pill ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => onCategoryChange(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          flexWrap: 'wrap',
        }}
      >
        <span className="card-muted" style={{ fontSize: '0.85rem' }}>
          Showing <strong>{resultCount}</strong> result{resultCount === 1 ? '' : 's'}
        </span>
        {hasActiveFilter && onReset && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onReset}
          >
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}
