package com.focusflow.service;

import com.focusflow.dto.ClockStatusResponse;
import com.focusflow.entity.User;
import com.focusflow.entity.WorkSession;
import com.focusflow.entity.WorkStatus;
import com.focusflow.repository.WorkSessionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class ClockService {

    private final WorkSessionRepository workSessionRepository;
    private final ProfileService profileService;

    public ClockService(WorkSessionRepository workSessionRepository, ProfileService profileService) {
        this.workSessionRepository = workSessionRepository;
        this.profileService = profileService;
    }

    public ClockStatusResponse getTodayStatus(Long userId) {
        User user = profileService.getUserOrThrow(userId);
        LocalDate today = LocalDate.now();
        WorkSession session = workSessionRepository.findByUserIdAndWorkDate(userId, today)
                .orElse(null);
        return toResponse(user, today, session);
    }

    @Transactional
    public ClockStatusResponse checkIn(Long userId, String notes) {
        User user = profileService.getUserOrThrow(userId);
        LocalDate today = LocalDate.now();
        LocalDateTime now = LocalDateTime.now();

        WorkSession session = workSessionRepository.findByUserIdAndWorkDate(userId, today)
                .orElseGet(() -> {
                    WorkSession created = new WorkSession();
                    created.setUser(user);
                    created.setWorkDate(today);
                    return created;
                });

        if (session.getCheckInTime() == null) {
            session.setCheckInTime(now);
        }
        session.setCheckOutTime(null);
        session.setStatus(WorkStatus.WORKING);
        session.setTargetMinutes((int) Math.round(user.getDailyTargetHours() * 60));
        if (notes != null && !notes.isBlank()) {
            session.setNotes(notes.trim());
        }

        WorkSession saved = workSessionRepository.save(session);
        return toResponse(user, today, saved);
    }

    @Transactional
    public ClockStatusResponse checkOut(Long userId, String notes) {
        User user = profileService.getUserOrThrow(userId);
        LocalDate today = LocalDate.now();
        LocalDateTime now = LocalDateTime.now();

        WorkSession session = workSessionRepository.findByUserIdAndWorkDate(userId, today)
                .orElseGet(() -> {
                    WorkSession created = new WorkSession();
                    created.setUser(user);
                    created.setWorkDate(today);
                    created.setCheckInTime(now);
                    return created;
                });

        if (session.getCheckInTime() == null) {
            session.setCheckInTime(now);
        }
        session.setCheckOutTime(now);
        session.setStatus(WorkStatus.COMPLETED);
        session.setTargetMinutes((int) Math.round(user.getDailyTargetHours() * 60));
        if (notes != null && !notes.isBlank()) {
            session.setNotes(notes.trim());
        }

        WorkSession saved = workSessionRepository.save(session);
        return toResponse(user, today, saved);
    }

    private ClockStatusResponse toResponse(User user, LocalDate today, WorkSession session) {
        LocalDateTime now = LocalDateTime.now();
        long loggedMinutes = 0L;
        if (session != null && session.getCheckInTime() != null) {
            LocalDateTime end = session.getCheckOutTime() != null ? session.getCheckOutTime() : now;
            loggedMinutes = Math.max(0L, Duration.between(session.getCheckInTime(), end).toMinutes());
        }

        return new ClockStatusResponse(
                now,
                today,
                user.getWorkStartTime().toString(),
                user.getWorkEndTime().toString(),
                user.getDailyTargetHours(),
                session != null ? session.getStatus().name() : WorkStatus.NOT_STARTED.name(),
                session != null ? session.getCheckInTime() : null,
                session != null ? session.getCheckOutTime() : null,
                loggedMinutes,
                session != null ? session.getNotes() : null
        );
    }
}
