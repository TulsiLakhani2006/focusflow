package com.focusflow.dto;

public record AuthResponse(
        String token,
        String tokenType,
        UserProfileResponse user
) {}
