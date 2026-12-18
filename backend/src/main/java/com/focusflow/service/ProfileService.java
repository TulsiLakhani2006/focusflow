package com.focusflow.service;

import com.focusflow.dto.ChangePasswordRequest;
import com.focusflow.dto.UpdateProfileRequest;
import com.focusflow.dto.UserProfileResponse;
import com.focusflow.entity.User;
import com.focusflow.exception.ApiException;
import com.focusflow.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;

@Service
public class ProfileService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public ProfileService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User getUserOrThrow(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User profile not found."));
    }

    public UserProfileResponse getProfile(Long userId) {
        return UserProfileResponse.from(getUserOrThrow(userId));
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = getUserOrThrow(userId);
        user.setName(request.name().trim());

        if (request.jobTitle() != null) {
            user.setJobTitle(request.jobTitle().trim().isEmpty() ? "Employee" : request.jobTitle().trim());
        }
        if (request.department() != null) {
            user.setDepartment(request.department().trim().isEmpty() ? "General" : request.department().trim());
        }
        if (request.bio() != null) {
            user.setBio(request.bio().trim());
        }

        LocalTime nextStart = request.workStartTime() != null
                ? LocalTime.parse(request.workStartTime())
                : user.getWorkStartTime();
        LocalTime nextEnd = request.workEndTime() != null
                ? LocalTime.parse(request.workEndTime())
                : user.getWorkEndTime();

        if (!nextEnd.isAfter(nextStart)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Work end time must be after work start time.");
        }

        user.setWorkStartTime(nextStart);
        user.setWorkEndTime(nextEnd);

        if (request.dailyTargetHours() != null) {
            user.setDailyTargetHours(request.dailyTargetHours());
        }
        if (request.focusDurationMinutes() != null) {
            user.setFocusDurationMinutes(request.focusDurationMinutes());
        }
        if (request.shortBreakMinutes() != null) {
            user.setShortBreakMinutes(request.shortBreakMinutes());
        }
        if (request.longBreakMinutes() != null) {
            user.setLongBreakMinutes(request.longBreakMinutes());
        }
        if (request.cyclesBeforeLongBreak() != null) {
            user.setCyclesBeforeLongBreak(request.cyclesBeforeLongBreak());
        }
        if (request.breakRemindersEnabled() != null) {
            user.setBreakRemindersEnabled(request.breakRemindersEnabled());
        }
        if (request.soundEnabled() != null) {
            user.setSoundEnabled(request.soundEnabled());
        }

        return UserProfileResponse.from(userRepository.save(user));
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = getUserOrThrow(userId);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect.");
        }
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }
}
