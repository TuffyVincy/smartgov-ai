package com.smartgov.users;

import com.smartgov.config.ApiException;
import com.smartgov.dto.ApiResponse;
import com.smartgov.security.AuthPrincipal;
import com.smartgov.store.PortalModels.UserRecord;
import com.smartgov.store.SmartGovDataStore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/users")
public class UsersController {
    private static final List<String> ALLOWED_PROFILE_FIELDS = List.of(
            "dob", "gender", "annualIncome", "occupation", "education",
            "category", "state", "district", "address"
    );

    private final SmartGovDataStore store;
    private final PasswordEncoder passwordEncoder;

    public UsersController(SmartGovDataStore store, PasswordEncoder passwordEncoder) {
        this.store = store;
        this.passwordEncoder = passwordEncoder;
    }

    public record PasswordChangeRequest(
            @NotBlank String currentPassword,
            @NotBlank @Pattern(regexp = "^(?=.*\\d).{8,}$", message = "New password must be at least 8 chars and include a number") String newPassword
    ) {}

    @GetMapping("/profile")
    public ApiResponse<Map<String, Object>> getProfile(@AuthenticationPrincipal AuthPrincipal principal) {
        UserRecord user = store.findUserById(principal.id());
        if (user == null) {
            throw new ApiException(HttpStatus.NOT_FOUND, "User not found.");
        }
        return ApiResponse.ok(Map.of("user", user));
    }

    @PatchMapping("/profile")
    public ApiResponse<Map<String, Object>> updateProfile(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestBody Map<String, Object> body
    ) {
        UserRecord user = store.findUserById(principal.id());
        if (user == null) {
            throw new ApiException(HttpStatus.NOT_FOUND, "User not found.");
        }

        if (body.get("fullName") instanceof String fn && fn.trim().length() >= 3) {
            user.setFullName(fn.trim());
        }
        if (body.get("phone") instanceof String ph && ph.trim().matches("^\\d{10}$")) {
            user.setPhone(ph.trim());
        }
        if (body.get("profile") instanceof Map<?, ?> incomingProfile) {
            Map<String, Object> current = new LinkedHashMap<>(user.getProfile());
            for (String key : ALLOWED_PROFILE_FIELDS) {
                if (incomingProfile.containsKey(key)) {
                    current.put(key, incomingProfile.get(key));
                }
            }
            user.setProfile(current);
        }

        return ApiResponse.ok("Profile updated successfully.", Map.of("user", user));
    }

    @PatchMapping("/password")
    public ApiResponse<Void> changePassword(
            @AuthenticationPrincipal AuthPrincipal principal,
            @Valid @RequestBody PasswordChangeRequest req
    ) {
        UserRecord user = store.findUserById(principal.id());
        if (user == null) {
            throw new ApiException(HttpStatus.NOT_FOUND, "User not found.");
        }
        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Current password is incorrect.");
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        return ApiResponse.message("Password updated successfully.");
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> listAllUsers() {
        return ApiResponse.ok(Map.of("users", store.users));
    }
}
