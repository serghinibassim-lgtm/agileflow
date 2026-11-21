package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.history.TaskHistoryResponse;
import com.bassim.agilflowplatforme.entities.TaskHistory;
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

    public TaskHistoryService(TaskHistoryRepository repository) {
        this.repository = repository;
    }

    public List<TaskHistoryResponse> findAll() {
        return repository.findAll().stream()
                .map(TaskHistoryMapper::toResponse)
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