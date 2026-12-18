package com.focusflow.service;

import com.focusflow.dto.CreateFocusSessionRequest;
import com.focusflow.dto.FocusSessionResponse;
import com.focusflow.dto.FocusSummaryResponse;
import com.focusflow.entity.FocusSession;
import com.focusflow.entity.SessionType;
import com.focusflow.entity.User;
import com.focusflow.repository.FocusSessionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class FocusSessionService {

    private final FocusSessionRepository focusSessionRepository;
    private final ProfileService profileService;

    public FocusSessionService(FocusSessionRepository focusSessionRepository, ProfileService profileService) {
        this.focusSessionRepository = focusSessionRepository;
        this.profileService = profileService;
    }

    @Transactional
    public FocusSessionResponse createSession(Long userId, CreateFocusSessionRequest request) {
        User user = profileService.getUserOrThrow(userId);
        LocalDateTime endedAt = request.endedAt() != null ? request.endedAt() : LocalDateTime.now();
        LocalDateTime startedAt = request.startedAt() != null
                ? request.startedAt()
                : endedAt.minusSeconds(request.actualSeconds());

        FocusSession session = new FocusSession();
        session.setUser(user);
        session.setSessionType(request.sessionType());
        session.setPresetName(request.presetName().trim());
        session.setPlannedMinutes(request.plannedMinutes());
        session.setActualSeconds(request.actualSeconds());
        session.setCompleted(request.completed());
        session.setTaskTitle(request.taskTitle() != null ? request.taskTitle().trim() : null);
        session.setStartedAt(startedAt);
        session.setEndedAt(endedAt);

        return FocusSessionResponse.from(focusSessionRepository.save(session));
    }

    @Transactional(readOnly = true)
    public FocusSummaryResponse getSummary(Long userId) {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);

        List<FocusSession> allSessions = focusSessionRepository.findByUserIdOrderByEndedAtDesc(userId);

        long todayFocusSeconds = allSessions.stream()
                .filter(s -> s.getSessionType() == SessionType.FOCUS)
                .filter(s -> !s.getEndedAt().isBefore(startOfDay) && !s.getEndedAt().isAfter(endOfDay))
                .mapToLong(FocusSession::getActualSeconds)
                .sum();

        long todayCompletedFocusSessions = allSessions.stream()
                .filter(s -> s.getSessionType() == SessionType.FOCUS && Boolean.TRUE.equals(s.getCompleted()))
                .filter(s -> !s.getEndedAt().isBefore(startOfDay) && !s.getEndedAt().isAfter(endOfDay))
                .count();

        long totalFocusSeconds = allSessions.stream()
                .filter(s -> s.getSessionType() == SessionType.FOCUS)
                .mapToLong(FocusSession::getActualSeconds)
                .sum();

        long totalCompletedFocusSessions = allSessions.stream()
                .filter(s -> s.getSessionType() == SessionType.FOCUS && Boolean.TRUE.equals(s.getCompleted()))
                .count();

        List<FocusSessionResponse> recent = allSessions.stream()
                .limit(15)
                .map(FocusSessionResponse::from)
                .toList();

        return new FocusSummaryResponse(
                todayFocusSeconds / 60,
                todayCompletedFocusSessions,
                totalFocusSeconds / 60,
                totalCompletedFocusSessions,
                recent
        );
    }
}
