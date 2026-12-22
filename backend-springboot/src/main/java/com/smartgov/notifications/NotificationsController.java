package com.smartgov.notifications;

import com.smartgov.config.ApiException;
import com.smartgov.dto.ApiResponse;
import com.smartgov.security.AuthPrincipal;
import com.smartgov.store.PortalModels.NotificationRecord;
import com.smartgov.store.SmartGovDataStore;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Objects;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationsController {
    private final SmartGovDataStore store;

    public NotificationsController(SmartGovDataStore store) {
        this.store = store;
    }

    @GetMapping
    public ApiResponse<Map<String, Object>> listMine(
            @AuthenticationPrincipal AuthPrincipal user,
            @RequestParam(defaultValue = "false") boolean unreadOnly,
            @RequestParam(required = false) String type
    ) {
        List<NotificationRecord> list = store.notifications.stream()
                .filter(n -> Objects.equals(n.userId, user.id()))
                .filter(n -> !unreadOnly || !n.isRead)
                .filter(n -> type == null || "All".equals(type) || type.equals(n.type))
                .toList();

        long unreadCount = store.notifications.stream()
                .filter(n -> Objects.equals(n.userId, user.id()) && !n.isRead)
                .count();

        return ApiResponse.ok(Map.of("unreadCount", unreadCount, "notifications", list));
    }

    @PatchMapping("/{id}/read")
    public ApiResponse<Map<String, Object>> markRead(
            @PathVariable String id,
            @AuthenticationPrincipal AuthPrincipal user
    ) {
        NotificationRecord n = store.notifications.stream()
                .filter(item -> item.id.equals(id))
                .findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Notification not found."));

        if (!Objects.equals(n.userId, user.id())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Forbidden: Cannot modify another user notification.");
        }
        n.isRead = true;
        return ApiResponse.ok(Map.of("notification", n));
    }

    @PatchMapping("/read-all")
    public ApiResponse<Void> markAllRead(@AuthenticationPrincipal AuthPrincipal user) {
        int updated = 0;
        for (NotificationRecord n : store.notifications) {
            if (Objects.equals(n.userId, user.id()) && !n.isRead) {
                n.isRead = true;
                updated++;
            }
        }
        return ApiResponse.message(updated + " notification(s) marked as read.");
    }

    @PostMapping("/announcements")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> broadcast(@RequestBody Map<String, Object> body) {
        String title = String.valueOf(body.getOrDefault("title", "")).trim();
        String message = String.valueOf(body.getOrDefault("message", "")).trim();
        if (title.length() < 3 || message.length() < 5) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Announcement title and message are required.");
        }

        long count = store.users.stream().filter(u -> u.isActive()).peek(u ->
                store.createNotification(u.id(), "Announcement: " + title, message, "Announcement", "/home")
        ).count();

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.message("Broadcast delivered to " + count + " active user(s)."));
    }
}
