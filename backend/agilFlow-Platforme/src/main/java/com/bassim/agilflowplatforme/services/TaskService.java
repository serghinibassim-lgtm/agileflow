package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.task.CreateTaskRequest;
import com.bassim.agilflowplatforme.dto.task.TaskResponse;
import com.bassim.agilflowplatforme.dto.task.UpdateTaskRequest;
import com.bassim.agilflowplatforme.entities.SprintBacklogItem;
import com.bassim.agilflowplatforme.entities.Task;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.enums.TaskStatus;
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
    private final UserService userService;

    public TaskService(TaskRepository taskRepository, SprintBacklogItemRepository sprintBacklogItemRepository, UserRepository userRepository, UserService userService) {
        this.taskRepository = taskRepository;
        this.sprintBacklogItemRepository = sprintBacklogItemRepository;
        this.userRepository = userRepository;
        this.userService = userService;
    }

    public List<TaskResponse> findAll() {
        return findAll(null, null);
    }

    public List<TaskResponse> findAll(UUID assignedToId, TaskStatus status) {
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        return taskRepository.findAll().stream()
                .filter(t -> adminSys || (currentUser != null && currentUser.getOrganization() != null && t.getSprintBacklogItem() != null && t.getSprintBacklogItem().getSprint() != null && t.getSprintBacklogItem().getSprint().getProject() != null && t.getSprintBacklogItem().getSprint().getProject().getOrganization() != null && currentUser.getOrganization().getId().equals(t.getSprintBacklogItem().getSprint().getProject().getOrganization().getId())))
                .filter(t -> assignedToId == null || (t.getAssignedTo() != null && assignedToId.toString().equals(t.getAssignedTo().getUser_id())))
                .filter(t -> status == null || status.equals(t.getStatus()))
                .map(TaskMapper::toResponse)
                .toList();
    }

    public TaskResponse findById(UUID id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (!adminSys && currentUser != null && currentUser.getOrganization() != null && task.getSprintBacklogItem() != null && task.getSprintBacklogItem().getSprint() != null && task.getSprintBacklogItem().getSprint().getProject() != null && task.getSprintBacklogItem().getSprint().getProject().getOrganization() != null && !currentUser.getOrganization().getId().equals(task.getSprintBacklogItem().getSprint().getProject().getOrganization().getId())) {
            throw new ResourceNotFoundException("Task not found with id: " + id);
        }
        return TaskMapper.toResponse(task);
    }

    public TaskResponse create(CreateTaskRequest request) {
        Task task = TaskMapper.toEntity(request);
        if (request.sprintBacklogItemId() != null) {
            SprintBacklogItem sbi = sprintBacklogItemRepository.findById(request.sprintBacklogItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("SprintBacklogItem not found with id: " + request.sprintBacklogItemId()));
            User currentUser = userService.getCurrentUser();
            boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
            if (!adminSys && currentUser != null && currentUser.getOrganization() != null && sbi.getSprint() != null && sbi.getSprint().getProject() != null && sbi.getSprint().getProject().getOrganization() != null && !currentUser.getOrganization().getId().equals(sbi.getSprint().getProject().getOrganization().getId())) {
                throw new ResourceNotFoundException("SprintBacklogItem not found with id: " + request.sprintBacklogItemId());
            }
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