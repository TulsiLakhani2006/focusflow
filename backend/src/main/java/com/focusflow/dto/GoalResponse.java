
package com.focusflow.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class GoalResponse {

    private Long id;
    private String title;
    private String description;
    private LocalDate goalDate;
    private Boolean completed;
    private LocalDateTime createdAt;

    public GoalResponse() {
    }

    public GoalResponse(Long id, String title,
                        String description, LocalDate goalDate,
                        Boolean completed, LocalDateTime createdAt) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.goalDate = goalDate;
        this.completed = completed;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public LocalDate getGoalDate() {
        return goalDate;
    }

    public Boolean getCompleted() {
        return completed;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
