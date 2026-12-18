package com.focusflow.dto;

import com.focusflow.entity.SessionType;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public record CreateFocusSessionRequest(
        @NotNull(message = "Session type is required.")
        SessionType sessionType,

        @NotBlank(message = "Preset name is required.")
        @Size(max = 60)
        String presetName,

        @NotNull(message = "Planned minutes is required.")
        @Min(value = 1, message = "Planned minutes must be at least 1.")
        @Max(value = 240, message = "Planned minutes cannot exceed 240.")
        Integer plannedMinutes,

        @NotNull(message = "Actual seconds is required.")
        @Min(value = 1, message = "Actual seconds must be at least 1.")
        Integer actualSeconds,

        @NotNull
        Boolean completed,

        @Size(max = 200)
        String taskTitle,

        LocalDateTime startedAt,
        LocalDateTime endedAt
) {}
