
package com.focusflow.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.focusflow.dto.GoalProgressResponse;
import com.focusflow.dto.GoalRequest;
import com.focusflow.dto.GoalResponse;
import com.focusflow.dto.QuoteResponse;
import com.focusflow.dto.TipResponse;
import com.focusflow.entity.User;
import com.focusflow.repository.UserRepository;
import com.focusflow.service.MotivationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class MotivationController {

    private final MotivationService motivationService;
    private final UserRepository userRepository;

    public MotivationController(
            MotivationService motivationService,
            UserRepository userRepository) {

        this.motivationService = motivationService;
        this.userRepository = userRepository;
    }

    private Long getUserId(Authentication authentication) {

    if (authentication == null ||
            !authentication.isAuthenticated()) {
        throw new RuntimeException("User not authenticated");
    }

    User user = userRepository
            .findByEmailIgnoreCase(authentication.getName())
            .orElseThrow(() ->
                new RuntimeException("User not found")
            );

    return user.getId();
}

    // ---------------- QUOTES ----------------

    @GetMapping("/motivation/quote")
    public ResponseEntity<QuoteResponse> getQuote() {

        return ResponseEntity.ok(
            motivationService.getDailyQuote()
        );
    }

    @GetMapping("/motivation/quote/refresh")
public ResponseEntity<QuoteResponse> refreshQuote(
        Authentication authentication) {

    Long userId = getUserId(authentication);

    return ResponseEntity.ok(
        motivationService.refreshQuote(userId)
    );
}

    // ---------------- TIPS ----------------

    @GetMapping("/motivation/tip")
    public ResponseEntity<TipResponse> getTip() {

        return ResponseEntity.ok(
            motivationService.getDailyTip()
        );
    }

    // ---------------- GOALS ----------------

    @GetMapping("/goals")
    public ResponseEntity<List<GoalResponse>> getGoals(
            Authentication authentication) {

        Long userId = getUserId(authentication);

        return ResponseEntity.ok(
            motivationService.getGoals(userId)
        );
    }

    @PostMapping("/goals")
    public ResponseEntity<GoalResponse> addGoal(
            Authentication authentication,
            @Valid @RequestBody GoalRequest request) {

        Long userId = getUserId(authentication);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(motivationService.addGoal(userId, request));
    }

    @PutMapping("/goals/{id}")
    public ResponseEntity<GoalResponse> updateGoal(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody GoalRequest request) {

        Long userId = getUserId(authentication);

        return ResponseEntity.ok(
            motivationService.updateGoal(userId, id, request)
        );
    }

    @PatchMapping("/goals/{id}/complete")
    public ResponseEntity<GoalResponse> toggleGoal(
            Authentication authentication,
            @PathVariable Long id) {

        Long userId = getUserId(authentication);

        return ResponseEntity.ok(
            motivationService.toggleGoal(userId, id)
        );
    }

    @DeleteMapping("/goals/{id}")
    public ResponseEntity<Void> deleteGoal(
            Authentication authentication,
            @PathVariable Long id) {

        Long userId = getUserId(authentication);

        motivationService.deleteGoal(userId, id);

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/goals/progress")
    public ResponseEntity<GoalProgressResponse> getProgress(
            Authentication authentication) {

        Long userId = getUserId(authentication);

        return ResponseEntity.ok(
            motivationService.getProgress(userId)
        );
    }
}
