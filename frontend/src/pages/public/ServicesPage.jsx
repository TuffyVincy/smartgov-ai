import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { SERVICE_CATEGORIES } from '../../data/servicesData';
import { usePortal } from '../../context/portalConfig';
import { apiRequest } from '../../services/apiClient';
import PageHeader from '../../components/common/PageHeader';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import ServiceCard from '../../components/services/ServiceCard';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';

export default function ServicesPage() {
  const { services } = usePortal();
  const activeServices = useMemo(
    () => services.filter((s) => s.isActive !== false),
    [services]
  );
  const departments = useMemo(
    () => ['All', ...Array.from(new Set(activeServices.map((s) => s.department)))],
    [activeServices]
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get('q') || '');
  const [category, setCategory] = useState('All');
  const [department, setDepartment] = useState('All');
  const [smartResults, setSmartResults] = useState(null);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    const trimmed = search.trim();
    if (!trimmed) {
      return undefined;
    }

    const timer = setTimeout(() => {
      apiRequest(
        `/search/services?q=${encodeURIComponent(trimmed)}&category=${encodeURIComponent(category)}`
      )
        .then((res) => {
          setSmartResults(res?.data?.results || null);
        })
        .catch(() => {
          setSmartResults(null);
        });

      apiRequest(`/search/suggestions?q=${encodeURIComponent(trimmed)}`)
        .then((res) => {
          setSuggestions(res?.data?.suggestions || []);
        })
        .catch(() => {
          setSuggestions([]);
        });
    }, 200);

    return () => clearTimeout(timer);
  }, [search, category]);

  const visibleSuggestions = search.trim() ? suggestions : [];

  const filteredServices = useMemo(() => {
    if (smartResults && search.trim()) {
      return smartResults.filter(
        (srv) => department === 'All' || srv.department === department
      );
    }

    const q = search.trim().toLowerCase();
    return activeServices.filter((service) => {
      const matchesCategory =
        category === 'All' || service.category === category;
      const matchesDept =
        department === 'All' || service.department === department;
      const matchesQuery =
        !q ||
        service.title.toLowerCase().includes(q) ||
        service.shortDescription.toLowerCase().includes(q) ||
        service.department.toLowerCase().includes(q) ||
        service.category.toLowerCase().includes(q);
      return matchesCategory && matchesDept && matchesQuery;
    });
  }, [smartResults, activeServices, search, category, department]);

  const handleReset = () => {
    setSearch('');
    setCategory('All');
    setDepartment('All');
    setSmartResults(null);
    setSuggestions([]);
    if (searchParams.has('q')) {
      setSearchParams({});
    }
  };

  return (
    <div className="container page-section">
      <PageHeader
        title="Government Services Directory"
        subtitle='Search naturally (e.g., "I need proof of my residence") or filter by category and department.'
        breadcrumbs={[{ label: 'Home', to: '/home' }, { label: 'Services' }]}
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder='Try "I need proof of my residence" or "renew driving licence"...'
        categories={SERVICE_CATEGORIES}
        activeCategory={category}
        onCategoryChange={setCategory}
        dropdownLabel="Department"
        dropdownValue={department}
        dropdownOptions={departments}
        onDropdownChange={setDepartment}
        resultCount={filteredServices.length}
        onReset={handleReset}
      />

      {visibleSuggestions.length > 0 && (
        <div
          className="hero-suggestions"
          style={{ marginBottom: '1rem' }}
          aria-label="Smart search suggestions"
        >
          <span
            className="card-muted"
            style={{
              fontSize: '0.82rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
            }}
          >
            <Sparkles size={13} aria-hidden="true" /> Suggestions:
          </span>
          {visibleSuggestions.map((item) => (
            <button
              key={item}
              type="button"
              className="suggestion-chip"
              onClick={() => setSearch(item)}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      {filteredServices.length > 0 ? (
        <div className="grid-3">
          {filteredServices.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No matching services found"
          description="Try clearing your filters or searching with broader keywords."
          action={
            <Button variant="primary" size="sm" onClick={handleReset}>
              Show All Services
            </Button>
          }
        />
      )}
    </div>
  );
}
