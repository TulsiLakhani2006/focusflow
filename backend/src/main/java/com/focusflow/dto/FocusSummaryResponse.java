package com.focusflow.dto;

import java.util.List;

public record FocusSummaryResponse(
        long todayFocusMinutes,
        long todayCompletedFocusSessions,
        long totalFocusMinutes,
        long totalCompletedFocusSessions,
        List<FocusSessionResponse> recentSessions
) {}
