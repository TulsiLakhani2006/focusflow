package com.focusflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record TaskRequest(
        @NotBlank(message = "Task title is required.")
        @Size(max = 200, message = "Task title cannot exceed 200 characters.")
        String title,

        @Size(max = 1000, message = "Description cannot exceed 1000 characters.")
        String description,

        @Size(max = 50)
        String category,

        @Size(max = 30)
        String priority,

        LocalDate dueDate,
        Boolean done
) {}
