package com.focusflow.dto;

import jakarta.validation.constraints.NotBlank;

public class ScheduleStatusRequest {

    @NotBlank
    private String status;

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}