package com.smartgov.applications;

import com.smartgov.config.ApiException;
import com.smartgov.dto.ApiResponse;
import com.smartgov.security.AuthPrincipal;
import com.smartgov.store.PortalModels.*;
import com.smartgov.store.SmartGovDataStore;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/v1/applications")
public class ApplicationsController {
    private static final List<String> VALID_STATUSES = List.of(
            "Submitted",
            "Under Verification",
            "Under Review",
            "Additional Information Required",
            "Approved",
            "Rejected"
    );

    private final SmartGovDataStore store;

    public ApplicationsController(SmartGovDataStore store) {
        this.store = store;
    }

    private boolean canAccess(ApplicationRecord app, AuthPrincipal user) {
        return switch (user.role()) {
            case "admin" -> true;
            case "citizen" -> Objects.equals(app.citizenId, user.id());
            case "officer" -> Objects.equals(app.department, user.department());
            default -> false;
        };
    }

    private ApplicationRecord findOrThrow(String id) {
        return store.applications.stream()
                .filter(a -> a.id.equals(id))
                .findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Application not found."));
    }

    @GetMapping
    public ApiResponse<Map<String, Object>> list(@AuthenticationPrincipal AuthPrincipal user) {
        List<ApplicationRecord> scoped = store.applications.stream()
                .filter(app -> canAccess(app, user))
                .toList();
        return ApiResponse.ok(Map.of("count", scoped.size(), "applications", scoped));
    }

    @GetMapping("/{id}")
    public ApiResponse<Map<String, Object>> getOne(
            @PathVariable String id,
            @AuthenticationPrincipal AuthPrincipal user
    ) {
        ApplicationRecord app = findOrThrow(id);
        if (!canAccess(app, user)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Forbidden: Not authorized to view this application.");
        }
        return ApiResponse.ok(Map.of("application", app));
    }

    @PostMapping
    @PreAuthorize("hasRole('CITIZEN')")
    @SuppressWarnings("unchecked")
    public ResponseEntity<ApiResponse<Map<String, Object>>> create(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal AuthPrincipal user
    ) {
        String serviceId = String.valueOf(body.getOrDefault("serviceId", ""));
        ServiceItem service = store.services.stream()
                .filter(s -> s.id.equals(serviceId))
                .findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Selected service does not exist."));

        String appId = "SGV-2026-" + (1000 + new Random().nextInt(9000));
        String today = LocalDate.now().toString();
        String nowLabel = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd hh:mm a"));

        ApplicationRecord record = new ApplicationRecord();
        record.id = appId;
        record.citizenId = user.id();
        record.citizenName = user.fullName();
        record.serviceId = service.id;
        record.serviceTitle = service.title;
        record.department = service.department;
        record.submittedDate = today;
        record.updatedDate = today;
        record.status = "Submitted";
        record.officerRemarks = "Application received. Pending initial verification.";
        record.formData = body.get("formData") instanceof Map<?, ?> fd
                ? (Map<String, Object>) fd
                : Map.of();

        if (body.get("documents") instanceof List<?> docs) {
            int idx = 0;
            for (Object obj : docs) {
                if (obj instanceof Map<?, ?> dm) {
                    ApplicationDoc doc = new ApplicationDoc();
                    doc.id = "DOC-" + System.currentTimeMillis() + "-" + idx++;
                    doc.type = dm.get("type") != null ? String.valueOf(dm.get("type")) : "Supporting Proof";
                    doc.fileName = dm.get("fileName") != null ? String.valueOf(dm.get("fileName")) : "document.pdf";
                    doc.size = dm.get("size") != null ? String.valueOf(dm.get("size")) : "250 KB";
                    doc.status = "Pending";
                    doc.note = "";
                    doc.uploadedAt = today;
                    record.documents.add(doc);
                }
            }
        }

        record.timeline.add(new TimelineEntry(
                "Submitted", nowLabel, "Citizen Portal",
                "Submitted " + service.title + " application (" + appId + ")."
        ));
        store.applications.add(0, record);

        store.createNotification(
                user.id(),
                "Application Submitted — " + appId,
                "Your " + service.title + " application has been received by " + service.department + ".",
                "Application",
                "/citizen/applications/" + appId
        );

        store.users.stream()
                .filter(u -> "officer".equals(u.role()) && Objects.equals(u.department(), service.department))
                .forEach(off -> store.createNotification(
                        off.id(),
                        "New Application — " + appId,
                        user.fullName() + " submitted " + service.title + ".",
                        "Application",
                        "/officer/applications/" + appId
                ));

        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(Map.of("application", record)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('OFFICER')")
    public ApiResponse<Map<String, Object>> updateStatus(
            @PathVariable String id,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal AuthPrincipal user
    ) {
        ApplicationRecord app = findOrThrow(id);
        if (!Objects.equals(app.department, user.department())) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "Forbidden: Only " + app.department + " officers can update this record."
            );
        }

        String status = String.valueOf(body.getOrDefault("status", ""));
        String remarks = String.valueOf(body.getOrDefault("remarks", "")).trim();
        if (!VALID_STATUSES.contains(status)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid application status value.");
        }
        if (("Rejected".equals(status) || "Additional Information Required".equals(status))
                && remarks.length() < 5) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Remarks are required when rejecting or requesting additional information."
            );
        }

        app.status = status;
        app.updatedDate = LocalDate.now().toString();
        app.officerRemarks = remarks.isEmpty() ? "Updated to " + status + "." : remarks;
        app.timeline.add(new TimelineEntry(
                status,
                LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd hh:mm a")),
                "Officer " + user.fullName(),
                app.officerRemarks
        ));

        store.createNotification(
                app.citizenId,
                status + " — " + app.id,
                app.officerRemarks,
                "Application",
                "/citizen/applications/" + app.id
        );

        return ApiResponse.ok(Map.of("application", app));
    }

    @PatchMapping("/{id}/documents/{docId}")
    public ApiResponse<Map<String, Object>> updateDocument(
            @PathVariable String id,
            @PathVariable String docId,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal AuthPrincipal user
    ) {
        ApplicationRecord app = findOrThrow(id);
        ApplicationDoc doc = app.documents.stream()
                .filter(d -> d.id.equals(docId))
                .findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Document not found."));

        if ("officer".equals(user.role())) {
            if (!Objects.equals(app.department, user.department())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Forbidden: Department mismatch.");
            }
            doc.status = String.valueOf(body.getOrDefault("status", "Verified"));
            doc.note = String.valueOf(body.getOrDefault("note", ""));
            return ApiResponse.ok(Map.of("application", app));
        }

        if ("citizen".equals(user.role()) && Objects.equals(app.citizenId, user.id())) {
            if (body.get("fileName") instanceof String fn) doc.fileName = fn;
            if (body.get("size") instanceof String sz) doc.size = sz;
            doc.status = "Pending";
            doc.note = "Re-uploaded by citizen";
            app.status = "Under Verification";
            app.updatedDate = LocalDate.now().toString();
            app.timeline.add(new TimelineEntry(
                    "Under Verification",
                    LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd hh:mm a")),
                    "Citizen Portal",
                    "Re-uploaded " + doc.fileName + " for verification."
            ));
            return ApiResponse.ok(Map.of("application", app));
        }

        throw new ApiException(HttpStatus.FORBIDDEN, "Forbidden: Not authorized to update document.");
    }
}
