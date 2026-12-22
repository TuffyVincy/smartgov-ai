package com.smartgov.recommendations;

import com.smartgov.config.ApiException;
import com.smartgov.store.PortalModels.SchemeItem;
import com.smartgov.store.PortalModels.SchemeRules;
import com.smartgov.store.SmartGovDataStore;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.text.NumberFormat;
import java.util.*;

@Service
public class SchemeRecommendationService {
    private static final int WEIGHT_INCOME = 30;
    private static final int WEIGHT_AGE = 20;
    private static final int WEIGHT_STUDENT = 20;
    private static final int WEIGHT_OCCUPATION = 15;
    private static final int WEIGHT_LOCATION = 10;
    private static final int WEIGHT_DEMOGRAPHIC = 5;

    private static final Map<String, double[]> AGE_RANGE_BOUNDS = Map.of(
            "under-18", new double[]{0, 17},
            "18-25", new double[]{18, 25},
            "26-40", new double[]{26, 40},
            "41-59", new double[]{41, 59},
            "60+", new double[]{60, 120}
    );

    private static final Map<String, double[]> INCOME_RANGE_BOUNDS = Map.of(
            "under-1.5L", new double[]{0, 150000},
            "1.5L-3L", new double[]{150001, 300000},
            "3L-6L", new double[]{300001, 600000},
            "above-6L", new double[]{600001, 99999999}
    );

    private final SmartGovDataStore store;
    private final NumberFormat indianNumberFormat = NumberFormat.getIntegerInstance(Locale.of("en", "IN"));

    public SchemeRecommendationService(SmartGovDataStore store) {
        this.store = store;
    }

    private record CitizenProfile(
            double[] ageBounds,
            double[] incomeBounds,
            String occupation,
            Boolean isStudent,
            String location,
            String category,
            String gender
    ) {}

    private CitizenProfile normalizeCitizenProfile(Map<String, Object> input) {
        if (input == null) {
            input = Map.of();
        }

        double[] ageBounds = null;
        Object rawAge = input.get("age");
        String ageRange = stringOrNull(input.get("ageRange"));
        if (rawAge != null && !String.valueOf(rawAge).isBlank()) {
            try {
                double numAge = Double.parseDouble(String.valueOf(rawAge));
                if (numAge < 0 || numAge > 120) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "Age must be between 0 and 120.");
                }
                ageBounds = new double[]{numAge, numAge};
            } catch (NumberFormatException ex) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid numeric age value.");
            }
        } else if (ageRange != null && AGE_RANGE_BOUNDS.containsKey(ageRange)) {
            ageBounds = AGE_RANGE_BOUNDS.get(ageRange);
        }

        double[] incomeBounds = null;
        Object rawIncome = input.get("annualIncome");
        String incomeRange = stringOrNull(input.get("incomeRange"));
        if (rawIncome != null && !String.valueOf(rawIncome).isBlank()) {
            try {
                double numIncome = Double.parseDouble(String.valueOf(rawIncome));
                if (numIncome < 0) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "Annual income must be 0 or greater.");
                }
                incomeBounds = new double[]{numIncome, numIncome};
            } catch (NumberFormatException ex) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid numeric annual income.");
            }
        } else if (incomeRange != null && INCOME_RANGE_BOUNDS.containsKey(incomeRange)) {
            incomeBounds = INCOME_RANGE_BOUNDS.get(incomeRange);
        }

        String occupation = lowerOrNull(input.get("occupation"));

        Boolean isStudent = null;
        Object rawStudent = input.get("isStudent");
        if (rawStudent instanceof Boolean b) {
            isStudent = b;
        } else if (rawStudent != null) {
            String s = String.valueOf(rawStudent).trim().toLowerCase();
            if ("yes".equals(s) || "true".equals(s)) isStudent = true;
            else if ("no".equals(s) || "false".equals(s)) isStudent = false;
        }
        if (isStudent == null && "student".equals(occupation)) {
            isStudent = true;
        }

        return new CitizenProfile(
                ageBounds,
                incomeBounds,
                occupation,
                isStudent,
                lowerOrNull(input.get("location")),
                lowerOrNull(input.get("category")),
                lowerOrNull(input.get("gender"))
        );
    }

    private String stringOrNull(Object o) {
        if (o == null) return null;
        String s = String.valueOf(o).trim();
        return s.isEmpty() ? null : s;
    }

    private String lowerOrNull(Object o) {
        String s = stringOrNull(o);
        return s == null ? null : s.toLowerCase();
    }

    private String formatINR(double amount) {
        synchronized (indianNumberFormat) {
            return indianNumberFormat.format(Math.round(amount));
        }
    }

    private Map<String, Object> evaluateScheme(SchemeItem scheme, CitizenProfile citizen) {
        SchemeRules rules = scheme.rules;
        if (rules == null) {
            rules = new SchemeRules();
            rules.minAge = 0;
            rules.maxAge = 120;
            rules.maxIncome = 99999999;
            rules.occupations = List.of("all");
            rules.targetLocations = List.of("all");
            rules.categories = List.of("all");
            rules.genders = List.of("all");
        }

        int applicableWeight = 0;
        int evaluatedWeight = 0;
        int matchedWeight = 0;

        List<String> matchedReasons = new ArrayList<>();
        List<String> missingAttributes = new ArrayList<>();
        String disqualifiedReason = null;

        // 1. Income Rule (Weight 30)
        if (rules.maxIncome > 0) {
            applicableWeight += WEIGHT_INCOME;
            if (citizen.incomeBounds() != null) {
                evaluatedWeight += WEIGHT_INCOME;
                if (citizen.incomeBounds()[0] <= rules.maxIncome) {
                    matchedWeight += WEIGHT_INCOME;
                    matchedReasons.add("Reported income fits within the Rs. " + formatINR(rules.maxIncome) + " ceiling");
                } else {
                    disqualifiedReason = "Income exceeds maximum ceiling of Rs. " + formatINR(rules.maxIncome);
                }
            } else {
                missingAttributes.add("Annual Household Income");
            }
        }

        // 2. Age Rule (Weight 20)
        applicableWeight += WEIGHT_AGE;
        int minAge = rules.minAge;
        int maxAge = rules.maxAge > 0 ? rules.maxAge : 120;
        if (citizen.ageBounds() != null) {
            evaluatedWeight += WEIGHT_AGE;
            boolean overlaps = citizen.ageBounds()[1] >= minAge && citizen.ageBounds()[0] <= maxAge;
            if (overlaps) {
                matchedWeight += WEIGHT_AGE;
                matchedReasons.add("Age falls within eligible bracket (" + minAge + "–" + maxAge + " years)");
            } else if (disqualifiedReason == null) {
                disqualifiedReason = "Outside eligible age range (" + minAge + "–" + maxAge + " years)";
            }
        } else {
            missingAttributes.add("Age / Age Range");
        }

        // 3. Student Status Rule (Weight 20)
        if (rules.requiresStudent) {
            applicableWeight += WEIGHT_STUDENT;
            if (citizen.isStudent() != null) {
                evaluatedWeight += WEIGHT_STUDENT;
                if (citizen.isStudent()) {
                    matchedWeight += WEIGHT_STUDENT;
                    matchedReasons.add("Confirmed current student status");
                } else if (disqualifiedReason == null) {
                    disqualifiedReason = "Scheme is restricted to enrolled students";
                }
            } else {
                missingAttributes.add("Student Enrollment Status");
            }
        }

        // 4. Occupation Rule (Weight 15)
        applicableWeight += WEIGHT_OCCUPATION;
        List<String> occs = rules.occupations != null ? rules.occupations : List.of("all");
        if (occs.contains("all")) {
            if (citizen.occupation() != null) {
                evaluatedWeight += WEIGHT_OCCUPATION;
                matchedWeight += WEIGHT_OCCUPATION;
                matchedReasons.add("Open to your occupation category");
            } else {
                missingAttributes.add("Occupation");
            }
        } else if (citizen.occupation() != null) {
            evaluatedWeight += WEIGHT_OCCUPATION;
            boolean matchesOcc = occs.stream().anyMatch(occ -> citizen.occupation().contains(occ));
            if (matchesOcc) {
                matchedWeight += WEIGHT_OCCUPATION;
                matchedReasons.add("Matches targeted occupation (" + citizen.occupation() + ")");
            } else if (disqualifiedReason == null) {
                disqualifiedReason = "Restricted to: " + String.join(", ", occs);
            }
        } else {
            missingAttributes.add("Occupation");
        }

        // 5. Location Rule (Weight 10)
        applicableWeight += WEIGHT_LOCATION;
        List<String> locs = rules.targetLocations != null ? rules.targetLocations : List.of("all");
        if (locs.contains("all")) {
            if (citizen.location() != null) {
                evaluatedWeight += WEIGHT_LOCATION;
                matchedWeight += WEIGHT_LOCATION;
                matchedReasons.add("Available in " + citizen.location() + " areas");
            } else {
                missingAttributes.add("Location (Urban / Rural)");
            }
        } else if (citizen.location() != null) {
            evaluatedWeight += WEIGHT_LOCATION;
            boolean matchesLoc = locs.stream().anyMatch(loc -> citizen.location().contains(loc));
            if (matchesLoc) {
                matchedWeight += WEIGHT_LOCATION;
                matchedReasons.add("Matches " + citizen.location() + " regional focus");
            } else if (disqualifiedReason == null) {
                disqualifiedReason = "Targeted for " + String.join("/", locs) + " areas";
            }
        } else {
            missingAttributes.add("Location (Urban / Rural)");
        }

        // 6. Gender / Social Category Rule (Weight 5)
        List<String> genders = rules.genders != null ? rules.genders : List.of("all");
        List<String> categories = rules.categories != null ? rules.categories : List.of("all");
        boolean genderRestricted = !genders.contains("all");
        boolean categoryRestricted = !categories.contains("all");
        if (genderRestricted || categoryRestricted) {
            applicableWeight += WEIGHT_DEMOGRAPHIC;
            boolean hasInput = (genderRestricted && citizen.gender() != null)
                    || (categoryRestricted && citizen.category() != null);
            if (hasInput) {
                evaluatedWeight += WEIGHT_DEMOGRAPHIC;
                boolean genderOk = !genderRestricted
                        || (citizen.gender() != null && genders.contains(citizen.gender()));
                boolean catOk = !categoryRestricted
                        || (citizen.category() != null && categories.contains(citizen.category()));
                if (genderOk && catOk) {
                    matchedWeight += WEIGHT_DEMOGRAPHIC;
                    matchedReasons.add("Matches demographic/category criteria");
                } else if (disqualifiedReason == null) {
                    disqualifiedReason = "Does not meet scheme gender/category criteria";
                }
            } else {
                if (genderRestricted) missingAttributes.add("Gender");
                if (categoryRestricted) missingAttributes.add("Social Category");
            }
        }

        int matchScore = (disqualifiedReason != null || applicableWeight == 0)
                ? 0
                : (int) Math.round(((double) matchedWeight / applicableWeight) * 100.0);

        int confidence = applicableWeight == 0
                ? 100
                : (int) Math.round(((double) evaluatedWeight / applicableWeight) * 100.0);

        String matchLabel;
        if (disqualifiedReason != null) {
            matchLabel = "Not Eligible";
        } else if (matchScore >= 75 && confidence >= 70) {
            matchLabel = "Strong Potential Match";
        } else if (matchScore >= 40) {
            matchLabel = "Potential Match";
        } else {
            matchLabel = "Needs More Info";
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("schemeId", scheme.id);
        result.put("title", scheme.title);
        result.put("category", scheme.category);
        result.put("ministry", scheme.ministry);
        result.put("benefit", scheme.benefit);
        result.put("summary", scheme.summary);
        result.put("url", scheme.url);
        result.put("requiredDocuments", scheme.requiredDocuments);
        result.put("eligible", disqualifiedReason == null);
        result.put("disqualifiedReason", disqualifiedReason);
        result.put("matchScore", matchScore);
        result.put("confidence", confidence);
        result.put("matchLabel", matchLabel);
        result.put("matchedReasons", matchedReasons);
        result.put("missingAttributes", missingAttributes);
        return result;
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> recommendSchemes(Map<String, Object> rawInput) {
        CitizenProfile citizen = normalizeCitizenProfile(rawInput);

        List<Map<String, Object>> evaluations = store.schemes.stream()
                .filter(s -> s.isActive)
                .map(s -> evaluateScheme(s, citizen))
                .toList();

        List<Map<String, Object>> recommendations = evaluations.stream()
                .filter(item -> Boolean.TRUE.equals(item.get("eligible")))
                .sorted((a, b) -> {
                    int scoreCmp = Integer.compare((int) b.get("matchScore"), (int) a.get("matchScore"));
                    if (scoreCmp != 0) return scoreCmp;
                    int confCmp = Integer.compare((int) b.get("confidence"), (int) a.get("confidence"));
                    if (confCmp != 0) return confCmp;
                    List<String> rA = (List<String>) a.get("matchedReasons");
                    List<String> rB = (List<String>) b.get("matchedReasons");
                    return Integer.compare(rB.size(), rA.size());
                })
                .toList();

        List<Map<String, Object>> excluded = evaluations.stream()
                .filter(item -> !Boolean.TRUE.equals(item.get("eligible")))
                .toList();

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("totalEvaluated", evaluations.size());
        payload.put("recommendedCount", recommendations.size());
        payload.put("disclaimer", "These recommendations indicate potential eligibility based on your inputs and are not a guarantee of approval. Final sanction depends on official document verification.");
        payload.put("recommendations", recommendations);
        payload.put("excluded", excluded);
        return payload;
    }
}
