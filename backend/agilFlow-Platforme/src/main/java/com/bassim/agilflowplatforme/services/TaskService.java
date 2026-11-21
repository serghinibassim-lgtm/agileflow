package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.task.CreateTaskRequest;
import com.bassim.agilflowplatforme.dto.task.TaskResponse;
import com.bassim.agilflowplatforme.dto.task.UpdateTaskRequest;
import com.bassim.agilflowplatforme.entities.SprintBacklogItem;
import com.bassim.agilflowplatforme.entities.Task;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.TaskMapper;
import com.bassim.agilflowplatforme.repositories.SprintBacklogItemRepository;
import com.bassim.agilflowplatforme.repositories.TaskRepository;
import com.bassim.agilflowplatforme.repositories.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class TaskService {

    private final TaskRepository taskRepository;
    private final SprintBacklogItemRepository sprintBacklogItemRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository, SprintBacklogItemRepository sprintBacklogItemRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.sprintBacklogItemRepository = sprintBacklogItemRepository;
        this.userRepository = userRepository;
    }

    public List<TaskResponse> findAll() {
        return taskRepository.findAll().stream()
                .map(TaskMapper::toResponse)
                .toList();
    }

    public TaskResponse findById(UUID id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));
        return TaskMapper.toResponse(task);
    }

    public TaskResponse create(CreateTaskRequest request) {
        Task task = TaskMapper.toEntity(request);
        if (request.sprintBacklogItemId() != null) {
            SprintBacklogItem sbi = sprintBacklogItemRepository.findById(request.sprintBacklogItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("SprintBacklogItem not found with id: " + request.sprintBacklogItemId()));
            task.setSprintBacklogItem(sbi);
        }
        if (request.assignedToId() != null) {
            User assignedTo = userRepository.findById(request.assignedToId()).orElse(null);
            task.setAssignedTo(assignedTo);
        }
        if (request.createdById() != null) {
            User createdBy = userRepository.findById(request.createdById()).orElse(null);
            task.setCreatedBy(createdBy);
        }
        return TaskMapper.toResponse(taskRepository.save(task));
    }

    public TaskResponse update(UUID id, UpdateTaskRequest request) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));
        TaskMapper.updateEntity(task, request);
        if (request.assignedToId() != null) {
            User assignedTo = userRepository.findById(request.assignedToId()).orElse(null);
            task.setAssignedTo(assignedTo);
        }
        return TaskMapper.toResponse(taskRepository.save(task));
    }

    public void deleteById(UUID id) {
        if (!taskRepository.existsById(id)) {
            throw new ResourceNotFoundException("Task not found with id: " + id);
        }
        taskRepository.deleteById(id);
    }
}