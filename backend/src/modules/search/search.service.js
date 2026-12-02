import { VERIFIED_SERVICES_KB } from '../ai/knowledgeBase.js';

const STOP_WORDS = new Set([
  'i', 'me', 'my', 'we', 'need', 'want', 'get', 'how', 'to', 'a', 'an', 'the',
  'of', 'for', 'in', 'on', 'is', 'are', 'can', 'do', 'please', 'help', 'with',
  'looking', 'apply', 'service', 'certificate',
]);

const SYNONYM_MAP = {
  residence: ['residence', 'domicile', 'address', 'stay', 'living', 'proof'],
  domicile: ['residence', 'domicile', 'address'],
  address: ['residence', 'domicile', 'address', 'licence'],
  income: ['income', 'salary', 'earnings', 'earning', 'annual'],
  salary: ['income', 'salary'],
  birth: ['birth', 'newborn', 'baby', 'child', 'born', 'hospital'],
  newborn: ['birth', 'newborn'],
  death: ['death', 'deceased', 'passed', 'demise'],
  community: ['community', 'caste', 'obc', 'sc', 'st', 'reservation'],
  caste: ['community', 'caste'],
  marriage: ['marriage', 'wedding', 'married', 'spouse', 'wife', 'husband'],
  wedding: ['marriage', 'wedding'],
  pension: ['pension', 'elderly', 'senior', 'retired', 'widow', 'disability'],
  senior: ['pension', 'senior', 'elderly'],
  scholarship: ['scholarship', 'student', 'college', 'tuition', 'study', 'education'],
  tuition: ['scholarship', 'tuition'],
  property: ['property', 'house', 'building', 'pid', 'tax', 'municipal'],
  house: ['property', 'house', 'residence'],
  water: ['water', 'tap', 'pipe', 'sewerage', 'drinking'],
  driving: ['driving', 'licence', 'license', 'dl', 'driver', 'rto'],
  licence: ['driving', 'licence', 'license'],
  license: ['driving', 'licence', 'license'],
  vehicle: ['vehicle', 'car', 'bike', 'rc', 'registration', 'ownership'],
  rc: ['vehicle', 'rc', 'registration'],
};

const POPULAR_NL_SUGGESTIONS = [
  'I need proof of my residence',
  'Income certificate for college scholarship',
  'Register a newborn baby birth certificate',
  'Renew my expired driving licence',
  'Old age pension monthly support',
  'Transfer vehicle RC ownership',
];

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function expandWithSynonyms(tokens) {
  const expanded = new Set(tokens);
  for (const token of tokens) {
    for (const [key, synonyms] of Object.entries(SYNONYM_MAP)) {
      if (key === token || synonyms.includes(token)) {
        expanded.add(key);
        synonyms.forEach((s) => expanded.add(s));
      }
    }
  }
  return Array.from(expanded);
}

function getBigrams(str) {
  const clean = str.toLowerCase().replace(/[^a-z0-9]/g, '');
  const set = new Set();
  for (let i = 0; i < clean.length - 1; i += 1) {
    set.add(clean.slice(i, i + 2));
  }
  return set;
}

function bigramSimilarity(a, b) {
  const setA = getBigrams(a);
  const setB = getBigrams(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let overlap = 0;
  setA.forEach((bg) => {
    if (setB.has(bg)) overlap += 1;
  });
  return (2 * overlap) / (setA.size + setB.size);
}

/**
 * Ranks services against natural-language queries using synonym expansion,
 * weighted field overlap, and character bigram similarity.
 */
export function searchServicesNaturalLanguage(rawQuery = '') {
  const query = String(rawQuery).trim();
  if (!query) {
    return {
      query: '',
      expandedTerms: [],
      results: VERIFIED_SERVICES_KB.map((srv) => ({
        ...srv,
        relevanceScore: 100,
        matchedTerms: [],
        matchReason: 'Showing all verified services',
      })),
    };
  }

  const baseTokens = tokenize(query);
  const queryTerms = expandWithSynonyms(baseTokens);
  const lowerQuery = query.toLowerCase();

  const scored = VERIFIED_SERVICES_KB.map((service) => {
    const lowerTitle = service.title.toLowerCase();
    const titleTokens = new Set(tokenize(service.title));
    const bodyText = `${service.category} ${service.department} ${service.eligibility} ${service.steps} ${service.requiredDocuments.join(' ')}`.toLowerCase();

    const matchedTitleTerms = [];
    const matchedBodyTerms = [];

    for (const term of queryTerms) {
      if (lowerTitle.includes(term) || titleTokens.has(term)) {
        matchedTitleTerms.push(term);
      } else if (bodyText.includes(term)) {
        matchedBodyTerms.push(term);
      }
    }

    let score = 0;
    if (lowerQuery.includes(lowerTitle) || lowerTitle.includes(lowerQuery)) {
      score += 45;
    }

    const titleCoverage =
      queryTerms.length > 0
        ? Math.min(1, matchedTitleTerms.length / Math.max(1, baseTokens.length))
        : 0;
    const titleRecall =
      titleTokens.size > 0
        ? Array.from(titleTokens).filter((tt) => queryTerms.includes(tt)).length /
          titleTokens.size
        : 0;
    const bodyCoverage =
      queryTerms.length > 0
        ? Math.min(1, matchedBodyTerms.length / Math.max(1, baseTokens.length))
        : 0;

    score += titleCoverage * 35;
    score += titleRecall * 35;
    score += bodyCoverage * 15;
    score += bigramSimilarity(query, service.title) * 20;

    const finalScore = Math.min(100, Math.round(score));
    const uniqueMatched = Array.from(
      new Set([...matchedTitleTerms, ...matchedBodyTerms])
    );

    const matchReason =
      matchedTitleTerms.length > 0
        ? `Strong intent match on "${matchedTitleTerms.slice(0, 3).join(', ')}"`
        : matchedBodyTerms.length > 0
          ? `Related to "${matchedBodyTerms.slice(0, 3).join(', ')}"`
          : 'Fuzzy title similarity';

    return {
      ...service,
      relevanceScore: finalScore,
      matchedTerms: uniqueMatched,
      matchReason,
    };
  })
    .filter((item) => item.relevanceScore >= 18)
    .sort((a, b) => b.relevanceScore - a.relevanceScore);

  return {
    query,
    expandedTerms: queryTerms,
    results: scored,
  };
}

/**
 * Returns live autocomplete suggestions mixing matching service titles and natural phrases.
 */
export function getSearchSuggestions(rawQuery = '') {
  const q = String(rawQuery).trim().toLowerCase();
  if (!q) {
    return POPULAR_NL_SUGGESTIONS.slice(0, 5);
  }

  const titleMatches = VERIFIED_SERVICES_KB.filter((s) =>
    s.title.toLowerCase().includes(q)
  ).map((s) => s.title);

  const phraseMatches = POPULAR_NL_SUGGESTIONS.filter((p) =>
    p.toLowerCase().includes(q)
  );

  const semanticTop = searchServicesNaturalLanguage(q)
    .results.slice(0, 3)
    .map((s) => s.title);

  return Array.from(
    new Set([...titleMatches, ...phraseMatches, ...semanticTop])
  ).slice(0, 6);
}
