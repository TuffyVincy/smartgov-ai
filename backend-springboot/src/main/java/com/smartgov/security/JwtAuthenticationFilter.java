package com.smartgov.security;

import com.smartgov.store.SmartGovDataStore;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtService jwtService;
    private final SmartGovDataStore store;

    public JwtAuthenticationFilter(JwtService jwtService, SmartGovDataStore store) {
        this.jwtService = jwtService;
        this.store = store;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7).trim();
            if (!token.isEmpty()) {
                try {
                    Claims claims = jwtService.parseAndVerify(token);
                    String userId = claims.getSubject();
                    var user = store.findUserById(userId);
                    if (user != null && user.isActive()) {
                        AuthPrincipal principal = new AuthPrincipal(
                                user.id(),
                                user.email(),
                                user.fullName(),
                                user.role(),
                                user.department()
                        );
                        var authorities = List.of(
                                new SimpleGrantedAuthority("ROLE_" + user.role().toUpperCase())
                        );
                        var auth = new UsernamePasswordAuthenticationToken(
                                principal, null, authorities
                        );
                        SecurityContextHolder.getContext().setAuthentication(auth);
                    }
                } catch (Exception ignored) {
                    SecurityContextHolder.clearContext();
                }
            }
        }
        filterChain.doFilter(request, response);
    }
}
