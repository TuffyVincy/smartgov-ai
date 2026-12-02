import { useMemo, useState } from 'react';
import { SCHEME_CATEGORIES } from '../../data/schemesData';
import { usePortal } from '../../context/portalConfig';
import PageHeader from '../../components/common/PageHeader';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import SchemeCard from '../../components/schemes/SchemeCard';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';

export default function SchemesPage() {
  const { schemes } = usePortal();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const filteredSchemes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return schemes
      .filter((s) => s.isActive !== false)
      .filter((scheme) => {
        const matchesCat = category === 'All' || scheme.category === category;
        const matchesQuery =
          !q ||
          scheme.title.toLowerCase().includes(q) ||
          scheme.summary.toLowerCase().includes(q) ||
          scheme.audience.toLowerCase().includes(q) ||
          scheme.ministry.toLowerCase().includes(q);
        return matchesCat && matchesQuery;
      });
  }, [schemes, search, category]);

  const handleReset = () => {
    setSearch('');
    setCategory('All');
  };

  return (
    <div className="container page-section">
      <PageHeader
        title="Government Welfare Schemes"
        subtitle="Discover scholarships, agricultural subsidies, housing support, and social security programs."
        breadcrumbs={[{ label: 'Home', to: '/home' }, { label: 'Schemes' }]}
        actions={
          <Button to="/schemes/recommend" variant="primary" size="sm">
            AI Scheme Recommender
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search scholarships, farmers, housing, pension, women..."
        categories={SCHEME_CATEGORIES}
        activeCategory={category}
        onCategoryChange={setCategory}
        resultCount={filteredSchemes.length}
        onReset={handleReset}
      />

      {filteredSchemes.length > 0 ? (
        <div className="grid-3">
          {filteredSchemes.map((scheme) => (
            <SchemeCard key={scheme.id} scheme={scheme} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No matching schemes found"
          description="Try another keyword or reset category filters."
          action={
            <Button variant="primary" size="sm" onClick={handleReset}>
              View All Schemes
            </Button>
          }
        />
      )}
    </div>
  );
}
