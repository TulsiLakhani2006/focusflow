
package com.focusflow.service;

import com.focusflow.dto.ScheduleRequest;
import com.focusflow.entity.Schedule;
import com.focusflow.repository.ScheduleRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@Service
public class ScheduleService {

    private final ScheduleRepository scheduleRepository;

    private static final Set<String> CATEGORIES =
            Set.of("WORK", "STUDY", "PERSONAL", "BREAK");

    private static final Set<String> STATUSES =
            Set.of("UPCOMING", "IN_PROGRESS", "COMPLETED");

    public ScheduleService(ScheduleRepository scheduleRepository) {
        this.scheduleRepository = scheduleRepository;
    }

    public List<Schedule> getAllSchedules(Long userId) {
        return scheduleRepository
                .findAllByUserIdOrderByScheduleDateAscStartTimeAsc(userId);
    }

    public List<Schedule> getUpcomingSchedules(Long userId) {
        return scheduleRepository.findUpcomingSchedules(
                userId, LocalDate.now()
        );
    }

    @Transactional
    public Schedule createSchedule(Long userId, ScheduleRequest request) {

        validate(request, null, userId);

        Schedule schedule = new Schedule();

        schedule.setUserId(userId);
        updateFields(schedule, request);

        return scheduleRepository.save(schedule);
    }

    @Transactional
    public Schedule updateSchedule(
            Long id, Long userId, ScheduleRequest request) {

        Schedule schedule = getOwnedSchedule(id, userId);

        validate(request, id, userId);
        updateFields(schedule, request);

        return scheduleRepository.save(schedule);
    }

    @Transactional
    public void deleteSchedule(Long id, Long userId) {

        Schedule schedule = getOwnedSchedule(id, userId);

        scheduleRepository.delete(schedule);
    }

    @Transactional
    public Schedule updateStatus(
            Long id, Long userId, String status) {

        if (status == null ||
                !STATUSES.contains(status.toUpperCase())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid schedule status"
            );
        }

        Schedule schedule = getOwnedSchedule(id, userId);

        schedule.setStatus(status.toUpperCase());

        return scheduleRepository.save(schedule);
    }

    private Schedule getOwnedSchedule(Long id, Long userId) {

        return scheduleRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Schedule not found"
                ));
    }

    private void validate(
            ScheduleRequest request,
            Long excludeId,
            Long userId) {

        if (request.getStartTime() == null ||
                request.getEndTime() == null ||
                !request.getEndTime().isAfter(request.getStartTime())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "End time must be after start time"
            );
        }

        if (request.getScheduleDate() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Schedule date is required"
            );
        }

        if (request.getCategory() == null ||
                !CATEGORIES.contains(request.getCategory().toUpperCase())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid category"
            );
        }

        if (!scheduleRepository.findOverlappingSchedules(
                userId,
                request.getScheduleDate(),
                request.getStartTime(),
                request.getEndTime(),
                excludeId
        ).isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You already have an activity during this time"
            );
        }
    }

    private void updateFields(
            Schedule schedule,
            ScheduleRequest request) {

        schedule.setTitle(request.getTitle().trim());
        schedule.setDescription(request.getDescription());
        schedule.setScheduleDate(request.getScheduleDate());
        schedule.setStartTime(request.getStartTime());
        schedule.setEndTime(request.getEndTime());
        schedule.setCategory(request.getCategory().toUpperCase());
    }
}
