package com.focusflow.security;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class TokenBlacklistService {

    private final Map<String, Instant> invalidatedTokens = new ConcurrentHashMap<>();

    public void invalidate(String token, Instant expiresAt) {
        if (token == null || token.isBlank()) {
            return;
        }
        pruneExpired();
        invalidatedTokens.put(token, expiresAt != null ? expiresAt : Instant.now().plusSeconds(86400));
    }

    public boolean isBlacklisted(String token) {
        Instant expiry = invalidatedTokens.get(token);
        if (expiry == null) {
            return false;
        }
        if (expiry.isBefore(Instant.now())) {
            invalidatedTokens.remove(token);
            return false;
        }
        return true;
    }

    private void pruneExpired() {
        Instant now = Instant.now();
        invalidatedTokens.entrySet().removeIf(entry -> entry.getValue().isBefore(now));
    }
}
