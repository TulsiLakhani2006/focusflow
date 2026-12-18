package com.focusflow.controller;

import com.focusflow.dto.CreateFocusSessionRequest;
import com.focusflow.dto.FocusSessionResponse;
import com.focusflow.dto.FocusSummaryResponse;
import com.focusflow.security.UserPrincipal;
import com.focusflow.service.FocusSessionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/focus-sessions")
public class FocusSessionController {

    private final FocusSessionService focusSessionService;

    public FocusSessionController(FocusSessionService focusSessionService) {
        this.focusSessionService = focusSessionService;
    }

    @GetMapping
    public ResponseEntity<FocusSummaryResponse> getSummary(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(focusSessionService.getSummary(principal.getId()));
    }

    @PostMapping
    public ResponseEntity<FocusSessionResponse> createSession(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateFocusSessionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(focusSessionService.createSession(principal.getId(), request));
    }
}
