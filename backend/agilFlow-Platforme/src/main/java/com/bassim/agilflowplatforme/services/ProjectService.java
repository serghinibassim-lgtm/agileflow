package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.project.CreateProjectRequest;
import com.bassim.agilflowplatforme.dto.project.ProjectResponse;
import com.bassim.agilflowplatforme.dto.project.UpdateProjectRequest;
import com.bassim.agilflowplatforme.entities.Organization;
import com.bassim.agilflowplatforme.entities.Project;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.ProjectMapper;
import com.bassim.agilflowplatforme.repositories.OrganizationRepository;
import com.bassim.agilflowplatforme.repositories.ProjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final OrganizationRepository organizationRepository;

    public ProjectService(ProjectRepository projectRepository, OrganizationRepository organizationRepository) {
        this.projectRepository = projectRepository;
        this.organizationRepository = organizationRepository;
    }

    public List<ProjectResponse> findAll() {
        return projectRepository.findAll().stream()
                .map(ProjectMapper::toResponse)
                .toList();
    }

    public ProjectResponse findById(UUID id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));
        return ProjectMapper.toResponse(project);
    }

    public ProjectResponse create(CreateProjectRequest request) {
        Project project = ProjectMapper.toEntity(request);
        if (request.organizationId() != null) {
            Organization organization = organizationRepository.findById(request.organizationId())
                    .orElseThrow(() -> new ResourceNotFoundException("Organization not found with id: " + request.organizationId()));
            project.setOrganization(organization);
        }
        return ProjectMapper.toResponse(projectRepository.save(project));
    }

    public ProjectResponse update(UUID id, UpdateProjectRequest request) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));
        ProjectMapper.updateEntity(project, request);
        return ProjectMapper.toResponse(projectRepository.save(project));
    }

    public void deleteById(UUID id) {
        if (!projectRepository.existsById(id)) {
            throw new ResourceNotFoundException("Project not found with id: " + id);
        }
        projectRepository.deleteById(id);
    }
}