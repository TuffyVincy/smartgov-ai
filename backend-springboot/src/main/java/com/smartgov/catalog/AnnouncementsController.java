package com.smartgov.catalog;

import com.smartgov.config.ApiException;
import com.smartgov.dto.ApiResponse;
import com.smartgov.store.PortalModels.AnnouncementRecord;
import com.smartgov.store.SmartGovDataStore;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/announcements")
public class AnnouncementsController {
    private final SmartGovDataStore store;

    public AnnouncementsController(SmartGovDataStore store) {
        this.store = store;
    }

    @GetMapping
    public ApiResponse<Map<String, Object>> list() {
        return ApiResponse.ok(Map.of("announcements", store.announcements));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> create(@RequestBody Map<String, Object> body) {
        String title = String.valueOf(body.getOrDefault("title", "")).trim();
        String summary = String.valueOf(body.getOrDefault("summary", "")).trim();
        String category = String.valueOf(body.getOrDefault("category", "Updates"));
        if (title.length() < 3 || summary.length() < 5) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Title and summary are required.");
        }

        AnnouncementRecord created = new AnnouncementRecord();
        created.id = "ann-" + System.currentTimeMillis();
        created.category = category;
        created.badge = switch (category) {
            case "Deadlines" -> "Deadline";
            case "New Schemes" -> "New";
            default -> "Update";
        };
        created.tone = switch (category) {
            case "Deadlines" -> "warning";
            case "New Schemes" -> "success";
            default -> "info";
        };
        created.date = LocalDate.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy", Locale.ENGLISH));
        created.title = title;
        created.summary = summary;

        store.announcements.add(0, created);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(Map.of("announcement", created)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> delete(@PathVariable String id) {
        boolean removed = store.announcements.removeIf(a -> a.id.equals(id));
        if (!removed) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Announcement not found.");
        }
        return ApiResponse.message("Announcement deleted.");
    }
}
