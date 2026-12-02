import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { HERO_METRICS, HERO_SUGGESTIONS } from '../../data/homeData';
import { useLanguage } from '../../context/languageConfig';
import { apiRequest } from '../../services/apiClient';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';

/**
 * Hero section with localized copy, interactive Smart Search bar, live suggestions, and trust metrics.
 */
export default function HeroSection() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState(HERO_SUGGESTIONS);
  const navigate = useNavigate();
  const { copy } = useLanguage();

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return undefined;
    }

    const timer = setTimeout(() => {
      apiRequest(`/search/suggestions?q=${encodeURIComponent(trimmed)}`)
        .then((res) => {
          if (res?.data?.suggestions?.length) {
            setSuggestions(res.data.suggestions);
          }
        })
        .catch(() => {
          // Keep default suggestions if backend is offline
        });
    }, 180);

    return () => clearTimeout(timer);
  }, [query]);

  const visibleSuggestions = query.trim() ? suggestions : HERO_SUGGESTIONS;

  const runSearch = (term) => {
    const trimmed = term.trim();
    navigate(
      trimmed ? `/services?q=${encodeURIComponent(trimmed)}` : '/services'
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <section className="home-hero" aria-labelledby="hero-heading">
      <div className="container home-hero-grid">
        <div className="stack-md">
          <div>
            <StatusBadge status="info" label={copy.heroBadge} />
          </div>

          <h1 id="hero-heading" className="home-hero-title">
            {copy.heroTitle}
          </h1>

          <p className="home-hero-subtitle">{copy.heroSubtitle}</p>

          <form
            onSubmit={handleSubmit}
            className="hero-search-form"
            role="search"
            aria-label="Search government services and schemes"
          >
            <Search
              size={20}
              style={{ color: 'var(--color-text-muted)', flexShrink: 0 }}
              aria-hidden="true"
            />
            <input
              type="search"
              className="hero-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label="Search services or welfare schemes"
            />
            <Button type="submit" variant="primary" size="sm">
              {copy.searchBtn}
            </Button>
          </form>

          <div className="hero-suggestions" aria-label="Popular searches">
            <span className="card-muted" style={{ fontSize: '0.82rem' }}>
              Popular:
            </span>
            {visibleSuggestions.map((item) => (
              <button
                key={item}
                type="button"
                className="suggestion-chip"
                onClick={() => {
                  setQuery(item);
                  runSearch(item);
                }}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="nav-actions" style={{ flexWrap: 'wrap', paddingTop: '0.25rem' }}>
            <Button to="/services" variant="primary">
              <span>{copy.ctaPrimary}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
            <Button to="/schemes/recommend" variant="outline">
              <Sparkles size={16} aria-hidden="true" />
              <span>{copy.ctaSecondary}</span>
            </Button>
          </div>
        </div>

        <aside className="hero-metrics-card" aria-label="Portal trust highlights">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck
              size={20}
              style={{ color: 'var(--color-green)' }}
              aria-hidden="true"
            />
            <strong style={{ color: 'var(--color-primary)' }}>
              Transparent Citizen Delivery
            </strong>
          </div>
          <p className="card-muted" style={{ marginTop: '0.35rem', fontSize: '0.88rem' }}>
            Single sign-on for citizens, department officers, and administrators
            with live milestone tracking.
          </p>

          <div className="hero-metrics-grid">
            {HERO_METRICS.map((metric) => (
              <div key={metric.label} className="metric-box">
                <span className="metric-value">{metric.value}</span>
                <span className="metric-label">{metric.label}</span>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: '1rem',
              paddingTop: '0.85rem',
              borderTop: '1px solid var(--color-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
              flexWrap: 'wrap',
            }}
          >
            <span className="card-muted" style={{ fontSize: '0.82rem' }}>
              Already applied?
            </span>
            <Button to="/citizen/applications" variant="secondary" size="sm">
              Track Application
            </Button>
          </div>
        </aside>
      </div>
    </section>
  );
}
