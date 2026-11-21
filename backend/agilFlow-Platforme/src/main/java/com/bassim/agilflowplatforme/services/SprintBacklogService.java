package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.sprintbacklog.AddSprintBacklogItemRequest;
import com.bassim.agilflowplatforme.dto.sprintbacklog.SprintBacklogItemResponse;
import com.bassim.agilflowplatforme.entities.ProductBacklogItem;
import com.bassim.agilflowplatforme.entities.Sprint;
import com.bassim.agilflowplatforme.entities.SprintBacklogItem;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.SprintBacklogItemMapper;
import com.bassim.agilflowplatforme.repositories.ProductBacklogItemRepository;
import com.bassim.agilflowplatforme.repositories.SprintBacklogItemRepository;
import com.bassim.agilflowplatforme.repositories.SprintRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class SprintBacklogService {

    private final SprintBacklogItemRepository repository;
    private final SprintRepository sprintRepository;
    private final ProductBacklogItemRepository backlogItemRepository;

    public SprintBacklogService(SprintBacklogItemRepository repository, SprintRepository sprintRepository, ProductBacklogItemRepository backlogItemRepository) {
        this.repository = repository;
        this.sprintRepository = sprintRepository;
        this.backlogItemRepository = backlogItemRepository;
    }

    public List<SprintBacklogItemResponse> findAll() {
        return repository.findAll().stream()
                .map(SprintBacklogItemMapper::toResponse)
                .toList();
    }

    public SprintBacklogItemResponse findById(UUID id) {
        SprintBacklogItem sbi = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SprintBacklogItem not found with id: " + id));
        return SprintBacklogItemMapper.toResponse(sbi);
    }

    public SprintBacklogItemResponse create(AddSprintBacklogItemRequest request) {
        SprintBacklogItem sbi = SprintBacklogItemMapper.toEntity(request);
        if (request.sprintId() != null) {
            Sprint sprint = sprintRepository.findById(request.sprintId())
                    .orElseThrow(() -> new ResourceNotFoundException("Sprint not found with id: " + request.sprintId()));
            sbi.setSprint(sprint);
        }
        if (request.backlogItemId() != null) {
            ProductBacklogItem item = backlogItemRepository.findById(request.backlogItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("BacklogItem not found with id: " + request.backlogItemId()));
            sbi.setBacklogItem(item);
        }
        return SprintBacklogItemMapper.toResponse(repository.save(sbi));
    }

    public void deleteById(UUID id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("SprintBacklogItem not found with id: " + id);
        }
        repository.deleteById(id);
    }
}