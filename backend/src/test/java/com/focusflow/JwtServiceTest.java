package com.focusflow;

import com.focusflow.security.JwtService;
import com.focusflow.security.TokenBlacklistService;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private final JwtService jwtService = new JwtService(
            "focusflow-test-secret-key-at-least-32-characters-long",
            3600000
    );

    @Test
    void generatesAndValidatesToken() {
        String token = jwtService.generateToken(42L, "alice@focusflow.com");
        assertNotNull(token);
        assertEquals("alice@focusflow.com", jwtService.extractEmail(token));
        assertTrue(jwtService.isTokenValid(token, "alice@focusflow.com"));
        assertFalse(jwtService.isTokenValid(token, "bob@focusflow.com"));
    }

    @Test
    void blacklistsTokenOnLogout() {
        TokenBlacklistService blacklist = new TokenBlacklistService();
        String token = jwtService.generateToken(1L, "user@focusflow.com");
        assertFalse(blacklist.isBlacklisted(token));

        blacklist.invalidate(token, Instant.now().plusSeconds(600));
        assertTrue(blacklist.isBlacklisted(token));
    }
}
