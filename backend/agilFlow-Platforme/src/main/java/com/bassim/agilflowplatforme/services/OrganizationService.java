package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.organization.CreateOrganizationRequest;
import com.bassim.agilflowplatforme.dto.organization.OrganizationResponse;
import com.bassim.agilflowplatforme.dto.organization.UpdateOrganizationRequest;
import com.bassim.agilflowplatforme.entities.Organization;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.OrganizationMapper;
import com.bassim.agilflowplatforme.repositories.OrganizationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class OrganizationService {

    private static final Logger log = LoggerFactory.getLogger(OrganizationService.class);

    private final OrganizationRepository organizationRepository;
    private final UserService userService;

    public OrganizationService(OrganizationRepository organizationRepository, UserService userService) {
        this.organizationRepository = organizationRepository;
        this.userService = userService;
    }

    public List<OrganizationResponse> findAll() {
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        return organizationRepository.findAll().stream()
                .filter(o -> adminSys || (currentUser != null && currentUser.getOrganization() != null && currentUser.getOrganization().getId().equals(o.getId())))
                .map(OrganizationMapper::toResponse)
                .toList();
    }

    public OrganizationResponse findById(UUID id) {
        Organization organization = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found with id: " + id));
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (!adminSys && currentUser != null && currentUser.getOrganization() != null && !currentUser.getOrganization().getId().equals(organization.getId())) {
            throw new ResourceNotFoundException("Organization not found with id: " + id);
        }
        return OrganizationMapper.toResponse(organization);
    }

    public OrganizationResponse create(CreateOrganizationRequest request) {
        Organization organization = OrganizationMapper.toEntity(request);
        return OrganizationMapper.toResponse(organizationRepository.save(organization));
    }

    public OrganizationResponse update(UUID id, UpdateOrganizationRequest request) {
        Organization organization = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found with id: " + id));
        OrganizationMapper.updateEntity(organization, request);
        return OrganizationMapper.toResponse(organizationRepository.save(organization));
    }


    public void deleteById(UUID id) {
        Organization organization = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found with id: " + id));

        User currentUser = userService.getCurrentUser();
        String actor = currentUser != null ? currentUser.getEmail() : "anonymous";
        log.info("Deleting organization id={} name={} by {} at {}", id, organization.getName(), actor, LocalDateTime.now());

        organizationRepository.delete(organization);
    }
}