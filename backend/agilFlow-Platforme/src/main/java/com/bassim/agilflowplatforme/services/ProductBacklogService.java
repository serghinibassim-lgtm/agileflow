package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.backlog.BacklogItemResponse;
import com.bassim.agilflowplatforme.dto.backlog.CreateBacklogItemRequest;
import com.bassim.agilflowplatforme.dto.backlog.UpdateBacklogItemRequest;
import com.bassim.agilflowplatforme.entities.ProductBacklogItem;
import com.bassim.agilflowplatforme.entities.Project;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.ProductBacklogItemMapper;
import com.bassim.agilflowplatforme.repositories.ProductBacklogItemRepository;
import com.bassim.agilflowplatforme.repositories.ProjectRepository;
import com.bassim.agilflowplatforme.repositories.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class ProductBacklogService {

    private final ProductBacklogItemRepository itemRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final UserService userService;

    public ProductBacklogService(ProductBacklogItemRepository itemRepository, ProjectRepository projectRepository, UserRepository userRepository, UserService userService) {
        this.itemRepository = itemRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.userService = userService;
    }

    public List<BacklogItemResponse> findAll() {
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        return itemRepository.findAll().stream()
                .filter(i -> adminSys || (currentUser != null && currentUser.getOrganization() != null && i.getProject() != null && i.getProject().getOrganization() != null && currentUser.getOrganization().getId().equals(i.getProject().getOrganization().getId())))
                .map(ProductBacklogItemMapper::toResponse)
                .toList();
    }

    public BacklogItemResponse findById(UUID id) {
        ProductBacklogItem item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Backlog item not found with id: " + id));
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (!adminSys && currentUser != null && currentUser.getOrganization() != null && item.getProject() != null && item.getProject().getOrganization() != null && !currentUser.getOrganization().getId().equals(item.getProject().getOrganization().getId())) {
            throw new ResourceNotFoundException("Backlog item not found with id: " + id);
        }
        return ProductBacklogItemMapper.toResponse(item);
    }

    public BacklogItemResponse create(CreateBacklogItemRequest request) {
        ProductBacklogItem item = ProductBacklogItemMapper.toEntity(request);
        if (request.projectId() != null) {
            Project project = projectRepository.findById(request.projectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + request.projectId()));
            User currentUser = userService.getCurrentUser();
            boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
            if (!adminSys && currentUser != null && currentUser.getOrganization() != null && project.getOrganization() != null && !currentUser.getOrganization().getId().equals(project.getOrganization().getId())) {
                throw new ResourceNotFoundException("Project not found with id: " + request.projectId());
            }
            item.setProject(project);
        }
        if (request.createdById() != null) {
            User user = userRepository.findById(request.createdById()).orElse(null);
            item.setCreatedBy(user);
        }
        return ProductBacklogItemMapper.toResponse(itemRepository.save(item));
    }

    public BacklogItemResponse update(UUID id, UpdateBacklogItemRequest request) {
        ProductBacklogItem item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Backlog item not found with id: " + id));
        ProductBacklogItemMapper.updateEntity(item, request);
        return ProductBacklogItemMapper.toResponse(itemRepository.save(item));
    }

    public void deleteById(UUID id) {
        if (!itemRepository.existsById(id)) {
            throw new ResourceNotFoundException("Backlog item not found with id: " + id);
        }
        itemRepository.deleteById(id);
    }
}