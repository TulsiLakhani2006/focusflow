
package com.focusflow.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.focusflow.entity.DailyGoal;

@Repository
public interface DailyGoalRepository
        extends JpaRepository<DailyGoal, Long> {

    List<DailyGoal> findAllByUserIdAndGoalDateOrderByCreatedAtDesc(
            Long userId, LocalDate goalDate
    );

    Optional<DailyGoal> findByIdAndUserId(
            Long id, Long userId
    );
}
