
package com.focusflow.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.focusflow.dto.TaskRequest;
import com.focusflow.dto.TaskResponse;
import com.focusflow.entity.Task;
import com.focusflow.entity.User;
import com.focusflow.exception.ResourceNotFoundException;
import com.focusflow.repository.TaskRepository;
import com.focusflow.repository.UserRepository;

@Service
@Transactional
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository,
                       UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    // Get all tasks of logged-in user
    @Transactional(readOnly = true)
    public List<TaskResponse> listTasks(Long userId) {

        return taskRepository
                .findAllByUser_IdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Create new task
    public TaskResponse createTask(Long userId, TaskRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found")
                );

        Task task = new Task();

        task.setUser(user);
        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        task.setCategory(request.getCategory());
        task.setPriority(request.getPriority());
        task.setDueDate(request.getDueDate());
        task.setDone(false);

        Task savedTask = taskRepository.save(task);

        return convertToResponse(savedTask);
    }

    // Update existing task
    public TaskResponse updateTask(Long userId, Long taskId,
                                   TaskRequest request) {

        Task task = getTask(userId, taskId);

        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        task.setCategory(request.getCategory());
        task.setPriority(request.getPriority());
        task.setDueDate(request.getDueDate());

        Task updatedTask = taskRepository.save(task);

        return convertToResponse(updatedTask);
    }

    // Toggle completed/pending status
    public TaskResponse toggleTask(Long userId, Long taskId) {

        Task task = getTask(userId, taskId);

        task.setDone(!task.isDone());

        Task updatedTask = taskRepository.save(task);

        return convertToResponse(updatedTask);
    }

    // Delete task
    public void deleteTask(Long userId, Long taskId) {

        Task task = getTask(userId, taskId);

        taskRepository.delete(task);
    }

    // Find task belonging to particular user
    private Task getTask(Long userId, Long taskId) {

        return taskRepository.findByIdAndUser_Id(taskId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Task not found with ID: " + taskId
                        )
                );
    }

    // Convert entity to response DTO
    private TaskResponse convertToResponse(Task task) {

        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getCategory(),
                task.getPriority(),
                task.getDueDate(),
                task.isDone(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }
}
