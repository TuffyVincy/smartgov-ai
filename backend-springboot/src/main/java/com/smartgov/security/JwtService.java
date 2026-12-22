package com.smartgov.security;

import com.smartgov.config.AppProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {
    private final SecretKey signingKey;
    private final long expirationMs;

    public JwtService(AppProperties props) {
        String rawSecret = props.getJwt().getSecret();
        if (rawSecret == null || rawSecret.length() < 32) {
            throw new IllegalStateException("smartgov.jwt.secret must be at least 32 characters.");
        }
        this.signingKey = Keys.hmacShaKeyFor(rawSecret.getBytes(StandardCharsets.UTF_8));
        this.expirationMs = props.getJwt().getExpirationMs();
    }

    public String generateToken(AuthPrincipal principal) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);
        var builder = Jwts.builder()
                .subject(principal.id())
                .claim("role", principal.role())
                .claim("email", principal.email())
                .claim("fullName", principal.fullName())
                .issuedAt(now)
                .expiration(expiry)
                .signWith(signingKey, Jwts.SIG.HS256);

        if (principal.department() != null) {
            builder.claim("department", principal.department());
        }
        return builder.compact();
    }

    public Claims parseAndVerify(String token) {
        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
