package com.focusflow.dto;

import com.focusflow.entity.User;
import java.time.LocalDateTime;

public record UserProfileResponse(
        Long id,
        String name,
        String email,
        String jobTitle,
        String department,
        String bio,
        String workStartTime,
        String workEndTime,
        Double dailyTargetHours,
        Integer focusDurationMinutes,
        Integer shortBreakMinutes,
        Integer longBreakMinutes,
        Integer cyclesBeforeLongBreak,
        Boolean breakRemindersEnabled,
        Boolean soundEnabled,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static UserProfileResponse from(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getJobTitle(),
                user.getDepartment(),
                user.getBio(),
                user.getWorkStartTime().toString(),
                user.getWorkEndTime().toString(),
                user.getDailyTargetHours(),
                user.getFocusDurationMinutes(),
                user.getShortBreakMinutes(),
                user.getLongBreakMinutes(),
                user.getCyclesBeforeLongBreak(),
                user.getBreakRemindersEnabled(),
                user.getSoundEnabled(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
