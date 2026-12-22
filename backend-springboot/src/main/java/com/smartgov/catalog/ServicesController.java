package com.smartgov.catalog;

import com.smartgov.config.ApiException;
import com.smartgov.dto.ApiResponse;
import com.smartgov.store.PortalModels.ServiceItem;
import com.smartgov.store.SmartGovDataStore;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/services")
public class ServicesController {
    private final SmartGovDataStore store;

    public ServicesController(SmartGovDataStore store) {
        this.store = store;
    }

    @GetMapping
    public ApiResponse<Map<String, Object>> listServices(
            @RequestParam(defaultValue = "false") boolean includeInactive
    ) {
        List<ServiceItem> items = includeInactive
                ? store.services
                : store.services.stream().filter(s -> s.isActive).toList();
        return ApiResponse.ok(Map.of("count", items.size(), "services", items));
    }

    @GetMapping("/{id}")
    public ApiResponse<Map<String, Object>> getService(@PathVariable String id) {
        ServiceItem item = store.services.stream()
                .filter(s -> s.id.equals(id))
                .findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Government service not found."));
        return ApiResponse.ok(Map.of("service", item));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createService(
            @RequestBody Map<String, Object> body
    ) {
        String title = String.valueOf(body.getOrDefault("title", "")).trim();
        String desc = String.valueOf(body.getOrDefault("shortDescription", "")).trim();
        if (title.length() < 3 || desc.length() < 5) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Service title and description are required.");
        }

        String slug = title.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        ServiceItem created = new ServiceItem();
        created.id = slug + "-" + (System.currentTimeMillis() % 1000);
        created.title = title;
        created.category = String.valueOf(body.getOrDefault("category", "Certificates"));
        created.department = String.valueOf(body.getOrDefault("department", "Revenue Department"));
        created.sla = String.valueOf(body.getOrDefault("sla", "5 Working Days"));
        created.fee = String.valueOf(body.getOrDefault("fee", "Free"));
        created.shortDescription = desc;
        created.eligibility = List.of("Resident citizen meeting department criteria.");
        created.requiredDocuments = Arrays.stream(
                String.valueOf(body.getOrDefault("requiredDocuments", "Identity Proof")).split(",")
        ).map(String::trim).filter(s -> !s.isEmpty()).toList();
        created.instructions = List.of("Complete service details accurately.", "Upload required supporting proofs.");
        created.formFields = List.of(Map.of("name", "applicantNote", "label", "Request Summary", "type", "text", "required", true, "placeholder", "Provide request details"));
        created.url = "/services/" + created.id;
        created.isActive = true;

        store.services.add(0, created);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(Map.of("service", created)));
    }

    @PatchMapping("/{id}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> toggleService(@PathVariable String id) {
        ServiceItem item = store.services.stream()
                .filter(s -> s.id.equals(id))
                .findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Service not found."));
        item.isActive = !item.isActive;
        return ApiResponse.ok(Map.of("service", item));
    }
}
