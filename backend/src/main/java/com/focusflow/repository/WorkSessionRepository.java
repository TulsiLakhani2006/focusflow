package com.focusflow.repository;

import com.focusflow.entity.WorkSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Optional;

public interface WorkSessionRepository extends JpaRepository<WorkSession, Long> {
    Optional<WorkSession> findByUserIdAndWorkDate(Long userId, LocalDate workDate);
}
