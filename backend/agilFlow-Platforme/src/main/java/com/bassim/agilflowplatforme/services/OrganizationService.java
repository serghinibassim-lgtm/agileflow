package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.organization.CreateOrganizationRequest;
import com.bassim.agilflowplatforme.dto.organization.OrganizationResponse;
import com.bassim.agilflowplatforme.dto.organization.UpdateOrganizationRequest;
import com.bassim.agilflowplatforme.entities.Organization;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.OrganizationMapper;
import com.bassim.agilflowplatforme.repositories.OrganizationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class OrganizationService {

    private final OrganizationRepository organizationRepository;

    public OrganizationService(OrganizationRepository organizationRepository) {
        this.organizationRepository = organizationRepository;
    }

    public List<OrganizationResponse> findAll() {
        return organizationRepository.findAll().stream()
                .map(OrganizationMapper::toResponse)
                .toList();
    }

    public OrganizationResponse findById(UUID id) {
        Organization organization = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found with id: " + id));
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
        if (!organizationRepository.existsById(id)) {
            throw new ResourceNotFoundException("Organization not found with id: " + id);
        }
        organizationRepository.deleteById(id);
    }
}