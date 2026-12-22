package com.smartgov.appointments;

import com.smartgov.config.ApiException;
import com.smartgov.dto.ApiResponse;
import com.smartgov.security.AuthPrincipal;
import com.smartgov.store.PortalModels.AppointmentRecord;
import com.smartgov.store.SmartGovDataStore;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Random;

@RestController
@RequestMapping("/api/v1/appointments")
public class AppointmentsController {
    private static final int MAX_SLOT_CAPACITY = 3;
    private final SmartGovDataStore store;

    public AppointmentsController(SmartGovDataStore store) {
        this.store = store;
    }

    @GetMapping
    public ApiResponse<Map<String, Object>> list(@AuthenticationPrincipal AuthPrincipal user) {
        List<AppointmentRecord> scoped = store.appointments.stream()
                .filter(apt -> switch (user.role()) {
                    case "admin" -> true;
                    case "citizen" -> Objects.equals(apt.citizenId, user.id());
                    case "officer" -> Objects.equals(apt.department, user.department());
                    default -> false;
                })
                .toList();
        return ApiResponse.ok(Map.of("count", scoped.size(), "appointments", scoped));
    }

    @PostMapping
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> book(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal AuthPrincipal user
    ) {
        String officeId = String.valueOf(body.getOrDefault("officeId", "")).trim();
        String officeName = String.valueOf(body.getOrDefault("officeName", "")).trim();
        String department = String.valueOf(body.getOrDefault("department", "")).trim();
        String date = String.valueOf(body.getOrDefault("date", "")).trim();
        String timeSlot = String.valueOf(body.getOrDefault("timeSlot", "")).trim();
        String purpose = String.valueOf(body.getOrDefault("purpose", "")).trim();
        String applicationId = body.get("applicationId") != null ? String.valueOf(body.get("applicationId")) : null;

        if (officeId.isEmpty() || date.isEmpty() || timeSlot.isEmpty() || purpose.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Office, date, time slot, and purpose are required.");
        }

        long slotCount = store.appointments.stream()
                .filter(a -> Objects.equals(a.officeId, officeId)
                        && Objects.equals(a.date, date)
                        && Objects.equals(a.timeSlot, timeSlot)
                        && "Booked".equals(a.status))
                .count();
        if (slotCount >= MAX_SLOT_CAPACITY) {
            throw new ApiException(HttpStatus.CONFLICT, "Selected time slot is full.");
        }

        boolean conflict = store.appointments.stream()
                .anyMatch(a -> Objects.equals(a.citizenId, user.id())
                        && Objects.equals(a.date, date)
                        && Objects.equals(a.timeSlot, timeSlot)
                        && "Booked".equals(a.status));
        if (conflict) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "Double booking blocked: You already have a booking on " + date + " at " + timeSlot + "."
            );
        }

        AppointmentRecord created = new AppointmentRecord();
        created.id = "APT-" + (500 + new Random().nextInt(499));
        created.citizenId = user.id();
        created.citizenName = user.fullName();
        created.officeId = officeId;
        created.officeName = officeName.isEmpty() ? department : officeName;
        created.department = department;
        created.applicationId = applicationId;
        created.date = date;
        created.timeSlot = timeSlot;
        created.purpose = purpose;
        created.status = "Booked";

        store.appointments.add(0, created);
        store.createNotification(
                user.id(),
                "Appointment Confirmed — " + created.id,
                created.officeName + " booked for " + date + " (" + timeSlot + ").",
                "Appointment",
                "/citizen/appointments"
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(Map.of("appointment", created)));
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasRole('CITIZEN')")
    public ApiResponse<Map<String, Object>> cancel(
            @PathVariable String id,
            @AuthenticationPrincipal AuthPrincipal user
    ) {
        AppointmentRecord apt = store.appointments.stream()
                .filter(a -> a.id.equals(id))
                .findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Appointment not found."));

        if (!Objects.equals(apt.citizenId, user.id())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Forbidden: Not your appointment.");
        }
        if (!"Booked".equals(apt.status)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only upcoming Booked appointments can be cancelled.");
        }
        apt.status = "Cancelled";
        return ApiResponse.ok(Map.of("appointment", apt));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('OFFICER')")
    public ApiResponse<Map<String, Object>> officerStatus(
            @PathVariable String id,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal AuthPrincipal user
    ) {
        AppointmentRecord apt = store.appointments.stream()
                .filter(a -> a.id.equals(id))
                .findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Appointment not found."));
        if (!Objects.equals(apt.department, user.department())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Forbidden: Department mismatch.");
        }
        apt.status = String.valueOf(body.getOrDefault("status", "Completed"));
        return ApiResponse.ok(Map.of("appointment", apt));
    }
}
