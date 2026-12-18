package com.focusflow.repository;

import com.focusflow.entity.FocusSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface FocusSessionRepository extends JpaRepository<FocusSession, Long> {
    List<FocusSession> findTop20ByUserIdOrderByEndedAtDesc(Long userId);
    List<FocusSession> findByUserIdAndEndedAtBetweenOrderByEndedAtDesc(
            Long userId,
            LocalDateTime start,
            LocalDateTime end
    );
    List<FocusSession> findByUserIdOrderByEndedAtDesc(Long userId);
}
