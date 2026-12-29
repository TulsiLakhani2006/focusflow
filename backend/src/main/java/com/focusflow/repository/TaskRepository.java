
package com.focusflow.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.focusflow.entity.Task;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findAllByUser_IdOrderByCreatedAtDesc(Long userId);

    Optional<Task> findByIdAndUser_Id(Long id, Long userId);
}
