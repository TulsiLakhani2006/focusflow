
package com.focusflow.repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.focusflow.entity.Schedule;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {

    List<Schedule> findAllByUserIdOrderByScheduleDateAscStartTimeAsc(
            Long userId
    );

    Optional<Schedule> findByIdAndUserId(Long id, Long userId);

    @Query("""
        SELECT s FROM Schedule s
        WHERE s.userId = :userId
        AND s.scheduleDate = :date
        AND s.startTime < :endTime
        AND s.endTime > :startTime
        AND (:excludeId IS NULL OR s.id <> :excludeId)
    """)
    List<Schedule> findOverlappingSchedules(
            @Param("userId") Long userId,
            @Param("date") LocalDate date,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime,
            @Param("excludeId") Long excludeId
    );

    @Query("""
        SELECT s FROM Schedule s
        WHERE s.userId = :userId
        AND s.scheduleDate >= :today
        AND s.status <> 'COMPLETED'
        ORDER BY s.scheduleDate ASC, s.startTime ASC
    """)
    List<Schedule> findUpcomingSchedules(
            @Param("userId") Long userId,
            @Param("today") LocalDate today
    );
}
