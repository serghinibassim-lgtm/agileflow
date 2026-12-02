package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.history.TaskHistoryResponse;
import com.bassim.agilflowplatforme.entities.TaskHistory;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.TaskHistoryMapper;
import com.bassim.agilflowplatforme.repositories.TaskHistoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class TaskHistoryService {
    private final TaskHistoryRepository repository;
    private final UserService userService;

    public TaskHistoryService(TaskHistoryRepository repository, UserService userService) {
        this.repository = repository;
        this.userService = userService;
    }

    public List<TaskHistoryResponse> findAll() {
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        return repository.findAll().stream()
                .filter(th -> adminSys || (currentUser != null && currentUser.getOrganization() != null && (
                        (th.getTask() != null && th.getTask().getSprintBacklogItem() != null && th.getTask().getSprintBacklogItem().getSprint() != null && th.getTask().getSprintBacklogItem().getSprint().getProject() != null && th.getTask().getSprintBacklogItem().getSprint().getProject().getOrganization() != null && currentUser.getOrganization().getId().equals(th.getTask().getSprintBacklogItem().getSprint().getProject().getOrganization().getId())) ||
                        (th.getPerformedBy() != null && th.getPerformedBy().getOrganization() != null && currentUser.getOrganization().getId().equals(th.getPerformedBy().getOrganization().getId())))))
                .map(TaskHistoryMapper::toResponse)
                .toList();
    }

    public List<TaskHistoryResponse> findByTaskId(UUID taskId) {
        return findAll().stream()
                .filter(th -> th.taskId() != null && th.taskId().equals(taskId))
                .toList();
    }

    public TaskHistoryResponse findById(UUID id) {
        TaskHistory t = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TaskHistory not found with id: " + id));
        return TaskHistoryMapper.toResponse(t);
    }

    public void deleteById(UUID id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("TaskHistory not found with id: " + id);
        }
        repository.deleteById(id);
    }
}