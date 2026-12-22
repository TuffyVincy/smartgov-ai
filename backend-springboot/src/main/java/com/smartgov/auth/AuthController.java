package com.smartgov.auth;

import com.smartgov.config.ApiException;
import com.smartgov.dto.ApiResponse;
import com.smartgov.security.AuthPrincipal;
import com.smartgov.security.JwtService;
import com.smartgov.store.PortalModels.UserRecord;
import com.smartgov.store.SmartGovDataStore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final SmartGovDataStore store;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            SmartGovDataStore store,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.store = store;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public record RegisterRequest(
            @NotBlank @Size(min = 3) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Pattern(regexp = "^\\d{10}$", message = "Phone must be 10 digits") String phone,
            @NotBlank @Pattern(regexp = "^(?=.*\\d).{8,}$", message = "Password must be at least 8 chars and include a number") String password
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record ForgotPasswordRequest(
            @NotBlank @Email String email
    ) {}

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Map<String, Object>>> register(
            @Valid @RequestBody RegisterRequest req
    ) {
        String email = req.email().trim().toLowerCase();
        if (store.findUserByEmail(email) != null) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        String id = "CIT-" + (1000 + new Random().nextInt(9000));
        UserRecord newUser = new UserRecord(
                id,
                req.fullName().trim(),
                email,
                req.phone().trim(),
                passwordEncoder.encode(req.password()),
                "citizen", // Always enforce citizen role on public registration
                null,
                true,
                new LinkedHashMap<>(),
                Instant.now().toString()
        );
        store.users.add(newUser);

        String token = jwtService.generateToken(new AuthPrincipal(
                newUser.id(), newUser.email(), newUser.fullName(), newUser.role(), null
        ));

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Citizen account registered successfully.", Map.of(
                        "token", token,
                        "user", newUser
                )));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<Map<String, Object>>> login(
            @Valid @RequestBody LoginRequest req
    ) {
        UserRecord user = store.findUserByEmail(req.email());
        if (user == null || !passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        if (!user.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Account is suspended. Contact the administrator.");
        }

        String token = jwtService.generateToken(new AuthPrincipal(
                user.id(), user.email(), user.fullName(), user.role(), user.department()
        ));

        return ResponseEntity.ok(ApiResponse.ok("Login successful.", Map.of(
                "token", token,
                "user", user
        )));
    }

    @PostMapping("/forgot-password")
    public ApiResponse<Void> forgotPassword(@Valid @RequestBody ForgotPasswordRequest req) {
        String email = req.email().trim().toLowerCase();
        return ApiResponse.message(
                "If an account exists for " + email + ", password reset instructions have been sent."
        );
    }

    @GetMapping("/me")
    public ApiResponse<Map<String, Object>> me(@AuthenticationPrincipal AuthPrincipal principal) {
        UserRecord user = store.findUserById(principal.id());
        if (user == null) {
            throw new ApiException(HttpStatus.NOT_FOUND, "User not found.");
        }
        return ApiResponse.ok(Map.of("user", user));
    }
}
