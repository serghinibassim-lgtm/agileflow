package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.sprint.CreateSprintRequest;
import com.bassim.agilflowplatforme.dto.sprint.SprintResponse;
import com.bassim.agilflowplatforme.dto.sprint.UpdateSprintRequest;
import com.bassim.agilflowplatforme.entities.Project;
import com.bassim.agilflowplatforme.entities.Sprint;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.SprintMapper;
import com.bassim.agilflowplatforme.repositories.ProjectRepository;
import com.bassim.agilflowplatforme.repositories.SprintRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class SprintService {

    private final SprintRepository sprintRepository;
    private final ProjectRepository projectRepository;

    public SprintService(SprintRepository sprintRepository, ProjectRepository projectRepository) {
        this.sprintRepository = sprintRepository;
        this.projectRepository = projectRepository;
    }

    public List<SprintResponse> findAll() {
        return sprintRepository.findAll().stream()
                .map(SprintMapper::toResponse)
                .toList();
    }

    public SprintResponse findById(UUID id) {
        Sprint sprint = sprintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sprint not found with id: " + id));
        return SprintMapper.toResponse(sprint);
    }

    public SprintResponse create(CreateSprintRequest request) {
        Sprint sprint = SprintMapper.toEntity(request);
        if (request.projectId() != null) {
            Project project = projectRepository.findById(request.projectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + request.projectId()));
            sprint.setProject(project);
        }
        return SprintMapper.toResponse(sprintRepository.save(sprint));
    }

    public SprintResponse update(UUID id, UpdateSprintRequest request) {
        Sprint sprint = sprintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sprint not found with id: " + id));
        SprintMapper.updateEntity(sprint, request);
        return SprintMapper.toResponse(sprintRepository.save(sprint));
    }

    public void deleteById(UUID id) {
        if (!sprintRepository.existsById(id)) {
            throw new ResourceNotFoundException("Sprint not found with id: " + id);
        }
        sprintRepository.deleteById(id);
    }
}