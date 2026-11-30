package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.acceptancecriterion.AcceptanceCriterionResponse;
import com.bassim.agilflowplatforme.dto.acceptancecriterion.CreateAcceptanceCriterionRequest;
import com.bassim.agilflowplatforme.entities.AcceptanceCriterion;
import com.bassim.agilflowplatforme.entities.ProductBacklogItem;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.AcceptanceCriterionMapper;
import com.bassim.agilflowplatforme.repositories.AcceptanceCriterionRepository;
import com.bassim.agilflowplatforme.repositories.ProductBacklogItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class AcceptanceCriterionService {

    private final AcceptanceCriterionRepository repository;
    private final ProductBacklogItemRepository backlogItemRepository;
    private final UserService userService;

    public AcceptanceCriterionService(AcceptanceCriterionRepository repository, ProductBacklogItemRepository backlogItemRepository, UserService userService) {
        this.repository = repository;
        this.backlogItemRepository = backlogItemRepository;
        this.userService = userService;
    }

    public List<AcceptanceCriterionResponse> findAll() {
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        return repository.findAll().stream()
                .filter(ac -> adminSys || (currentUser != null && currentUser.getOrganization() != null && ac.getBacklogItem() != null && ac.getBacklogItem().getProject() != null && ac.getBacklogItem().getProject().getOrganization() != null && currentUser.getOrganization().getId().equals(ac.getBacklogItem().getProject().getOrganization().getId())))
                .map(AcceptanceCriterionMapper::toResponse)
                .toList();
    }

    public AcceptanceCriterionResponse findById(UUID id) {
        AcceptanceCriterion ac = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AcceptanceCriterion not found with id: " + id));
        return AcceptanceCriterionMapper.toResponse(ac);
    }

    public AcceptanceCriterionResponse create(CreateAcceptanceCriterionRequest request) {
        AcceptanceCriterion ac = AcceptanceCriterionMapper.toEntity(request);
        if (request.backlogItemId() != null) {
            ProductBacklogItem item = backlogItemRepository.findById(request.backlogItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("BacklogItem not found with id: " + request.backlogItemId()));
            ac.setBacklogItem(item);
        }
        return AcceptanceCriterionMapper.toResponse(repository.save(ac));
    }

    public void deleteById(UUID id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("AcceptanceCriterion not found with id: " + id);
        }
        repository.deleteById(id);
    }
}