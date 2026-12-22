package com.smartgov.security;

public record AuthPrincipal(
        String id,
        String email,
        String fullName,
        String role,
        String department
) {}
