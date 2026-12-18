package com.focusflow.dto;

import com.focusflow.entity.Task;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record TaskResponse(
        Long id,
        String title,
        String description,
        String category,
        String priority,
        LocalDate dueDate,
        Boolean done,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static TaskResponse from(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getCategory(),
                task.getPriority(),
                task.getDueDate(),
                task.getDone(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }
}
