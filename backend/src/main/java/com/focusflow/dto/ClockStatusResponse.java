package com.focusflow.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record ClockStatusResponse(
        LocalDateTime serverTime,
        LocalDate workDate,
        String workStartTime,
        String workEndTime,
        Double dailyTargetHours,
        String status,
        LocalDateTime checkInTime,
        LocalDateTime checkOutTime,
        Long loggedMinutesToday,
        String notes
) {}
