package com.focusflow.service;

import com.focusflow.dto.TaskRequest;
import com.focusflow.dto.TaskResponse;
import com.focusflow.entity.Task;
import com.focusflow.entity.User;
import com.focusflow.exception.ApiException;
import com.focusflow.repository.TaskRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProfileService profileService;

    public TaskService(TaskRepository taskRepository, ProfileService profileService) {
        this.taskRepository = taskRepository;
        this.profileService = profileService;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> listTasks(Long userId) {
        return taskRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(TaskResponse::from)
                .toList();
    }

    @Transactional
    public TaskResponse createTask(Long userId, TaskRequest request) {
        User user = profileService.getUserOrThrow(userId);
        Task task = new Task();
        task.setUser(user);
        applyFields(task, request);
        task.setDone(request.done() != null ? request.done() : false);
        return TaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse updateTask(Long userId, Long taskId, TaskRequest request) {
        Task task = getOwnedTask(userId, taskId);
        applyFields(task, request);
        if (request.done() != null) {
            task.setDone(request.done());
        }
        return TaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse toggleTask(Long userId, Long taskId) {
        Task task = getOwnedTask(userId, taskId);
        task.setDone(!Boolean.TRUE.equals(task.getDone()));
        return TaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public void deleteTask(Long userId, Long taskId) {
        Task task = getOwnedTask(userId, taskId);
        taskRepository.delete(task);
    }

    private Task getOwnedTask(Long userId, Long taskId) {
        return taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Task not found."));
    }

    private void applyFields(Task task, TaskRequest request) {
        task.setTitle(request.title().trim());
        task.setDescription(request.description() != null ? request.description().trim() : "");
        task.setCategory(request.category() != null && !request.category().isBlank()
                ? request.category().trim()
                : "Work");
        task.setPriority(request.priority() != null && !request.priority().isBlank()
                ? request.priority().trim()
                : "Medium");
        task.setDueDate(request.dueDate());
    }
}
