package com.focusflow.dto;

import jakarta.validation.constraints.*;

public record UpdateProfileRequest(
        @NotBlank(message = "Full name is required.")
        @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters.")
        String name,

        @Size(max = 120, message = "Job title cannot exceed 120 characters.")
        String jobTitle,

        @Size(max = 120, message = "Department cannot exceed 120 characters.")
        String department,

        @Size(max = 500, message = "Bio cannot exceed 500 characters.")
        String bio,

        @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d(:[0-5]\\d)?$", message = "Work start time must be in HH:mm format.")
        String workStartTime,

        @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d(:[0-5]\\d)?$", message = "Work end time must be in HH:mm format.")
        String workEndTime,

        @DecimalMin(value = "1.0", message = "Daily target hours must be at least 1 hour.")
        @DecimalMax(value = "16.0", message = "Daily target hours cannot exceed 16 hours.")
        Double dailyTargetHours,

        @Min(value = 1, message = "Focus duration must be at least 1 minute.")
        @Max(value = 180, message = "Focus duration cannot exceed 180 minutes.")
        Integer focusDurationMinutes,

        @Min(value = 1, message = "Short break must be at least 1 minute.")
        @Max(value = 60, message = "Short break cannot exceed 60 minutes.")
        Integer shortBreakMinutes,

        @Min(value = 1, message = "Long break must be at least 1 minute.")
        @Max(value = 90, message = "Long break cannot exceed 90 minutes.")
        Integer longBreakMinutes,

        @Min(value = 1, message = "Cycles before long break must be at least 1.")
        @Max(value = 12, message = "Cycles before long break cannot exceed 12.")
        Integer cyclesBeforeLongBreak,

        Boolean breakRemindersEnabled,
        Boolean soundEnabled
) {}
