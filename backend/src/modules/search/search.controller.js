import {
  getSearchSuggestions,
  searchServicesNaturalLanguage,
} from './search.service.js';

export function searchServices(req, res) {
  const q = String(req.query.q || '');
  const category = String(req.query.category || 'All');

  const searchResult = searchServicesNaturalLanguage(q);
  const filteredResults =
    category === 'All'
      ? searchResult.results
      : searchResult.results.filter((s) => s.category === category);

  return res.status(200).json({
    success: true,
    data: {
      query: searchResult.query,
      expandedTerms: searchResult.expandedTerms,
      count: filteredResults.length,
      results: filteredResults,
    },
  });
}

export function fetchSuggestions(req, res) {
  const q = String(req.query.q || '');
  return res.status(200).json({
    success: true,
    data: {
      suggestions: getSearchSuggestions(q),
    },
  });
}
