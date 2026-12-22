package com.smartgov.catalog;

import com.smartgov.config.ApiException;
import com.smartgov.dto.ApiResponse;
import com.smartgov.store.PortalModels.SchemeItem;
import com.smartgov.store.PortalModels.SchemeRules;
import com.smartgov.store.SmartGovDataStore;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/schemes")
public class SchemesController {
    private final SmartGovDataStore store;

    public SchemesController(SmartGovDataStore store) {
        this.store = store;
    }

    @GetMapping
    public ApiResponse<Map<String, Object>> listSchemes(
            @RequestParam(defaultValue = "false") boolean includeInactive
    ) {
        List<SchemeItem> items = includeInactive
                ? store.schemes
                : store.schemes.stream().filter(s -> s.isActive).toList();
        return ApiResponse.ok(Map.of("count", items.size(), "schemes", items));
    }

    @GetMapping("/{id}")
    public ApiResponse<Map<String, Object>> getScheme(@PathVariable String id) {
        SchemeItem item = store.schemes.stream()
                .filter(s -> s.id.equals(id))
                .findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Government scheme not found."));
        return ApiResponse.ok(Map.of("scheme", item));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createScheme(
            @RequestBody Map<String, Object> body
    ) {
        String title = String.valueOf(body.getOrDefault("title", "")).trim();
        String summary = String.valueOf(body.getOrDefault("summary", "")).trim();
        if (title.length() < 3 || summary.length() < 5) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Scheme title and summary are required.");
        }

        String slug = title.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        SchemeItem created = new SchemeItem();
        created.id = slug + "-" + (System.currentTimeMillis() % 1000);
        created.title = title;
        created.category = String.valueOf(body.getOrDefault("category", "Social Welfare"));
        created.ministry = String.valueOf(body.getOrDefault("ministry", "Government of India"));
        created.benefit = String.valueOf(body.getOrDefault("benefit", "Direct Benefit Support"));
        created.audience = String.valueOf(body.getOrDefault("audience", "Eligible Citizens"));
        created.officialUrl = String.valueOf(body.getOrDefault("officialUrl", "https://www.myscheme.gov.in"));
        created.summary = summary;
        created.eligibilityCriteria = List.of(String.valueOf(body.getOrDefault("eligibilitySummary", "Subject to department criteria.")));
        created.benefitsList = List.of(created.benefit);
        created.requiredDocuments = List.of("Aadhaar / Identity Proof", "Income / Category Proof");
        created.applicationInstructions = List.of("Verify eligibility and apply through official portal.");
        created.relatedIds = List.of();
        created.url = "/schemes/" + created.id;
        created.isActive = true;

        SchemeRules rules = new SchemeRules();
        rules.minAge = 18;
        rules.maxAge = 100;
        rules.maxIncome = 500000;
        rules.requiresStudent = false;
        rules.occupations = List.of("all");
        rules.targetLocations = List.of("all");
        rules.categories = List.of("all");
        rules.genders = List.of("all");
        created.rules = rules;

        store.schemes.add(0, created);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(Map.of("scheme", created)));
    }

    @PatchMapping("/{id}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> toggleScheme(@PathVariable String id) {
        SchemeItem item = store.schemes.stream()
                .filter(s -> s.id.equals(id))
                .findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Scheme not found."));
        item.isActive = !item.isActive;
        return ApiResponse.ok(Map.of("scheme", item));
    }
}
