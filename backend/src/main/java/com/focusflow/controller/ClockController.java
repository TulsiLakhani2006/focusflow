package com.focusflow.controller;

import com.focusflow.dto.ClockNotesRequest;
import com.focusflow.dto.ClockStatusResponse;
import com.focusflow.security.UserPrincipal;
import com.focusflow.service.ClockService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/clock")
public class ClockController {

    private final ClockService clockService;

    public ClockController(ClockService clockService) {
        this.clockService = clockService;
    }

    @GetMapping("/today")
    public ResponseEntity<ClockStatusResponse> getTodayStatus(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(clockService.getTodayStatus(principal.getId()));
    }

    @PostMapping("/check-in")
    public ResponseEntity<ClockStatusResponse> checkIn(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody(required = false) ClockNotesRequest request
    ) {
        String notes = request != null ? request.notes() : null;
        return ResponseEntity.ok(clockService.checkIn(principal.getId(), notes));
    }

    @PostMapping("/check-out")
    public ResponseEntity<ClockStatusResponse> checkOut(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody(required = false) ClockNotesRequest request
    ) {
        String notes = request != null ? request.notes() : null;
        return ResponseEntity.ok(clockService.checkOut(principal.getId(), notes));
    }
}
