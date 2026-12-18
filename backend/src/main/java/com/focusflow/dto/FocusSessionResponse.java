package com.focusflow.dto;

import com.focusflow.entity.FocusSession;
import com.focusflow.entity.SessionType;
import java.time.LocalDateTime;

public record FocusSessionResponse(
        Long id,
        SessionType sessionType,
        String presetName,
        Integer plannedMinutes,
        Integer actualSeconds,
        Boolean completed,
        String taskTitle,
        LocalDateTime startedAt,
        LocalDateTime endedAt
) {
    public static FocusSessionResponse from(FocusSession session) {
        return new FocusSessionResponse(
                session.getId(),
                session.getSessionType(),
                session.getPresetName(),
                session.getPlannedMinutes(),
                session.getActualSeconds(),
                session.getCompleted(),
                session.getTaskTitle(),
                session.getStartedAt(),
                session.getEndedAt()
        );
    }
}
