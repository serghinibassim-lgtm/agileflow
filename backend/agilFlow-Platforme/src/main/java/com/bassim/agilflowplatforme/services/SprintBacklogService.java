package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.sprintbacklog.AddSprintBacklogItemRequest;
import com.bassim.agilflowplatforme.dto.sprintbacklog.SprintBacklogItemResponse;
import com.bassim.agilflowplatforme.entities.ProductBacklogItem;
import com.bassim.agilflowplatforme.entities.Sprint;
import com.bassim.agilflowplatforme.entities.SprintBacklogItem;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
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
    private final UserService userService;

    public SprintBacklogService(SprintBacklogItemRepository repository, SprintRepository sprintRepository, ProductBacklogItemRepository backlogItemRepository, UserService userService) {
        this.repository = repository;
        this.sprintRepository = sprintRepository;
        this.backlogItemRepository = backlogItemRepository;
        this.userService = userService;
    }

    public List<SprintBacklogItemResponse> findAll() {
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        return repository.findAll().stream()
                .filter(sbi -> adminSys || (currentUser != null && currentUser.getOrganization() != null && sbi.getSprint() != null && sbi.getSprint().getProject() != null && sbi.getSprint().getProject().getOrganization() != null && currentUser.getOrganization().getId().equals(sbi.getSprint().getProject().getOrganization().getId())))
                .map(SprintBacklogItemMapper::toResponse)
                .toList();
    }

    public SprintBacklogItemResponse findById(UUID id) {
        SprintBacklogItem sbi = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SprintBacklogItem not found with id: " + id));
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (!adminSys && currentUser != null && currentUser.getOrganization() != null && sbi.getSprint() != null && sbi.getSprint().getProject() != null && sbi.getSprint().getProject().getOrganization() != null && !currentUser.getOrganization().getId().equals(sbi.getSprint().getProject().getOrganization().getId())) {
            throw new ResourceNotFoundException("SprintBacklogItem not found with id: " + id);
        }
        return SprintBacklogItemMapper.toResponse(sbi);
    }

    public SprintBacklogItemResponse create(AddSprintBacklogItemRequest request) {
        SprintBacklogItem sbi = SprintBacklogItemMapper.toEntity(request);
        if (request.sprintId() != null) {
            Sprint sprint = sprintRepository.findById(request.sprintId())
                    .orElseThrow(() -> new ResourceNotFoundException("Sprint not found with id: " + request.sprintId()));
            User currentUser = userService.getCurrentUser();
            boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
            if (!adminSys && currentUser != null && currentUser.getOrganization() != null && sprint.getProject() != null && sprint.getProject().getOrganization() != null && !currentUser.getOrganization().getId().equals(sprint.getProject().getOrganization().getId())) {
                throw new ResourceNotFoundException("Sprint not found with id: " + request.sprintId());
            }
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