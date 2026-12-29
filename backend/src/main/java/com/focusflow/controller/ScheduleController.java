
package com.focusflow.controller;

import com.focusflow.dto.ScheduleRequest;
import com.focusflow.dto.ScheduleStatusRequest;
import com.focusflow.entity.Schedule;
import com.focusflow.security.UserPrincipal;
import com.focusflow.service.ScheduleService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/schedules")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173"
})
public class ScheduleController {

    private final ScheduleService scheduleService;

    public ScheduleController(ScheduleService scheduleService) {
        this.scheduleService = scheduleService;
    }

    @PostMapping
    public Schedule createSchedule(
            @Valid @RequestBody ScheduleRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {

        return scheduleService.createSchedule(
                principal.getId(), request
        );
    }

    @GetMapping
    public List<Schedule> getAllSchedules(
            @AuthenticationPrincipal UserPrincipal principal) {

        return scheduleService.getAllSchedules(principal.getId());
    }

    @GetMapping("/upcoming")
    public List<Schedule> getUpcomingSchedules(
            @AuthenticationPrincipal UserPrincipal principal) {

        return scheduleService.getUpcomingSchedules(principal.getId());
    }

    @PutMapping("/{id}")
    public Schedule updateSchedule(
            @PathVariable Long id,
            @Valid @RequestBody ScheduleRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {

        return scheduleService.updateSchedule(
                id, principal.getId(), request
        );
    }

    @DeleteMapping("/{id}")
    public void deleteSchedule(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {

        scheduleService.deleteSchedule(
                id, principal.getId()
        );
    }

    @PatchMapping("/{id}/status")
    public Schedule updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody ScheduleStatusRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {

        return scheduleService.updateStatus(
                id, principal.getId(), request.getStatus()
        );
    }
}
