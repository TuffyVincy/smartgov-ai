package com.smartgov.search;

import com.smartgov.store.PortalModels.ServiceItem;
import com.smartgov.store.SmartGovDataStore;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class SmartSearchService {
    private static final Set<String> STOP_WORDS = Set.of(
            "i", "me", "my", "we", "need", "want", "get", "how", "to", "a", "an", "the",
            "of", "for", "in", "on", "is", "are", "can", "do", "please", "help", "with",
            "looking", "apply", "service", "certificate"
    );

    private static final Map<String, List<String>> SYNONYMS = Map.ofEntries(
            Map.entry("residence", List.of("residence", "domicile", "address", "stay", "living", "proof")),
            Map.entry("domicile", List.of("residence", "domicile", "address")),
            Map.entry("address", List.of("residence", "domicile", "address", "licence")),
            Map.entry("income", List.of("income", "salary", "earnings", "earning", "annual")),
            Map.entry("birth", List.of("birth", "newborn", "baby", "child", "born", "hospital")),
            Map.entry("death", List.of("death", "deceased", "passed", "demise")),
            Map.entry("community", List.of("community", "caste", "obc", "sc", "st", "reservation")),
            Map.entry("marriage", List.of("marriage", "wedding", "married", "spouse")),
            Map.entry("pension", List.of("pension", "elderly", "senior", "retired", "widow", "disability")),
            Map.entry("scholarship", List.of("scholarship", "student", "college", "tuition", "study", "education")),
            Map.entry("property", List.of("property", "house", "building", "pid", "tax", "municipal")),
            Map.entry("water", List.of("water", "tap", "pipe", "sewerage", "drinking")),
            Map.entry("driving", List.of("driving", "licence", "license", "dl", "driver", "rto")),
            Map.entry("vehicle", List.of("vehicle", "car", "bike", "rc", "registration", "ownership"))
    );

    private static final List<String> POPULAR_SUGGESTIONS = List.of(
            "I need proof of my residence",
            "Income certificate for college scholarship",
            "Register a newborn baby birth certificate",
            "Renew my expired driving licence",
            "Old age pension monthly support",
            "Transfer vehicle RC ownership"
    );

    private final SmartGovDataStore store;

    public SmartSearchService(SmartGovDataStore store) {
        this.store = store;
    }

    private List<String> tokenize(String text) {
        if (text == null) return List.of();
        return Arrays.stream(text.toLowerCase().replaceAll("[^a-z0-9\\s]", " ").split("\\s+"))
                .filter(t -> t.length() >= 2 && !STOP_WORDS.contains(t))
                .toList();
    }

    private List<String> expandSynonyms(List<String> tokens) {
        Set<String> expanded = new LinkedHashSet<>(tokens);
        for (String token : tokens) {
            for (var entry : SYNONYMS.entrySet()) {
                if (entry.getKey().equals(token) || entry.getValue().contains(token)) {
                    expanded.add(entry.getKey());
                    expanded.addAll(entry.getValue());
                }
            }
        }
        return new ArrayList<>(expanded);
    }

    private Set<String> bigrams(String s) {
        String clean = s.toLowerCase().replaceAll("[^a-z0-9]", "");
        Set<String> set = new HashSet<>();
        for (int i = 0; i < clean.length() - 1; i++) {
            set.add(clean.substring(i, i + 2));
        }
        return set;
    }

    private double bigramSimilarity(String a, String b) {
        Set<String> setA = bigrams(a);
        Set<String> setB = bigrams(b);
        if (setA.isEmpty() || setB.isEmpty()) return 0.0;
        long overlap = setA.stream().filter(setB::contains).count();
        return (2.0 * overlap) / (setA.size() + setB.size());
    }

    public Map<String, Object> search(String rawQuery, String category) {
        String query = rawQuery == null ? "" : rawQuery.trim();
        List<ServiceItem> active = store.services.stream().filter(s -> s.isActive).toList();

        if (query.isEmpty()) {
            List<Map<String, Object>> all = active.stream()
                    .filter(s -> category == null || "All".equals(category) || category.equals(s.category))
                    .map(s -> toResultMap(s, 100, List.of(), "Showing all verified services"))
                    .toList();
            return Map.of("query", "", "expandedTerms", List.of(), "count", all.size(), "results", all);
        }

        List<String> baseTokens = tokenize(query);
        List<String> queryTerms = expandSynonyms(baseTokens);
        String lowerQuery = query.toLowerCase();

        List<Map<String, Object>> results = active.stream()
                .filter(s -> category == null || "All".equals(category) || category.equals(s.category))
                .map(service -> {
                    String lowerTitle = service.title.toLowerCase();
                    Set<String> titleTokens = new HashSet<>(tokenize(service.title));
                    String bodyText = (service.category + " " + service.department + " "
                            + String.join(" ", service.eligibility) + " "
                            + String.join(" ", service.instructions) + " "
                            + String.join(" ", service.requiredDocuments)).toLowerCase();

                    List<String> matchedTitle = new ArrayList<>();
                    List<String> matchedBody = new ArrayList<>();

                    for (String term : queryTerms) {
                        if (lowerTitle.contains(term) || titleTokens.contains(term)) {
                            matchedTitle.add(term);
                        } else if (bodyText.contains(term)) {
                            matchedBody.add(term);
                        }
                    }

                    double score = 0.0;
                    if (lowerQuery.contains(lowerTitle) || lowerTitle.contains(lowerQuery)) {
                        score += 45.0;
                    }
                    double titleCoverage = queryTerms.isEmpty() ? 0 : Math.min(1.0, (double) matchedTitle.size() / Math.max(1, baseTokens.size()));
                    double titleRecall = titleTokens.isEmpty() ? 0 : (double) titleTokens.stream().filter(queryTerms::contains).count() / titleTokens.size();
                    double bodyCoverage = queryTerms.isEmpty() ? 0 : Math.min(1.0, (double) matchedBody.size() / Math.max(1, baseTokens.size()));

                    score += titleCoverage * 35.0;
                    score += titleRecall * 35.0;
                    score += bodyCoverage * 15.0;
                    score += bigramSimilarity(query, service.title) * 20.0;

                    int finalScore = Math.min(100, (int) Math.round(score));
                    Set<String> uniqueMatched = new LinkedHashSet<>(matchedTitle);
                    uniqueMatched.addAll(matchedBody);

                    String reason = !matchedTitle.isEmpty()
                            ? "Strong intent match on \"" + String.join(", ", matchedTitle.subList(0, Math.min(3, matchedTitle.size()))) + "\""
                            : !matchedBody.isEmpty()
                                ? "Related to \"" + String.join(", ", matchedBody.subList(0, Math.min(3, matchedBody.size()))) + "\""
                                : "Fuzzy title similarity";

                    return toResultMap(service, finalScore, new ArrayList<>(uniqueMatched), reason);
                })
                .filter(m -> (int) m.get("relevanceScore") >= 18)
                .sorted((a, b) -> Integer.compare((int) b.get("relevanceScore"), (int) a.get("relevanceScore")))
                .toList();

        return Map.of("query", query, "expandedTerms", queryTerms, "count", results.size(), "results", results);
    }

    private Map<String, Object> toResultMap(ServiceItem s, int score, List<String> matchedTerms, String reason) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", s.id);
        m.put("title", s.title);
        m.put("category", s.category);
        m.put("department", s.department);
        m.put("sla", s.sla);
        m.put("fee", s.fee);
        m.put("shortDescription", s.shortDescription);
        m.put("url", s.url);
        m.put("relevanceScore", score);
        m.put("matchedTerms", matchedTerms);
        m.put("matchReason", reason);
        return m;
    }

    @SuppressWarnings("unchecked")
    public List<String> suggestions(String rawQuery) {
        String q = rawQuery == null ? "" : rawQuery.trim().toLowerCase();
        if (q.isEmpty()) {
            return POPULAR_SUGGESTIONS.subList(0, 5);
        }

        Set<String> out = new LinkedHashSet<>();
        store.services.stream()
                .filter(s -> s.title.toLowerCase().contains(q))
                .map(s -> s.title)
                .forEach(out::add);
        POPULAR_SUGGESTIONS.stream()
                .filter(p -> p.toLowerCase().contains(q))
                .forEach(out::add);

        List<Map<String, Object>> semantic = (List<Map<String, Object>>) search(q, "All").get("results");
        semantic.stream().limit(3).map(m -> String.valueOf(m.get("title"))).forEach(out::add);

        return out.stream().limit(6).toList();
    }
}
