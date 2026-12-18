package com.focusflow.dto;

import jakarta.validation.constraints.Size;

public record ClockNotesRequest(
        @Size(max = 300, message = "Notes cannot exceed 300 characters.")
        String notes
) {}
