package com.bassim.agilflowplatforme.web;

import com.bassim.agilflowplatforme.dto.history.ActivityHistoryResponse;
import com.bassim.agilflowplatforme.dto.project.CreateProjectRequest;
import com.bassim.agilflowplatforme.dto.project.ProjectResponse;
import com.bassim.agilflowplatforme.dto.project.UpdateProjectRequest;
import com.bassim.agilflowplatforme.services.ProjectService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public List<ProjectResponse> getAll() {
        return projectService.findAll();
    }

    @GetMapping("/{id}")
    public ProjectResponse getById(@PathVariable UUID id) {
        return projectService.findById(id);
    }

    @GetMapping("/{id}/history")
    public List<ActivityHistoryResponse> getHistory(@PathVariable UUID id) {
        return projectService.getHistory(id);
    }

    @PostMapping
    public ProjectResponse create(@Valid @RequestBody CreateProjectRequest request) {
        return projectService.create(request);
    }

    @PutMapping("/{id}")
    public ProjectResponse update(@PathVariable UUID id, @Valid @RequestBody UpdateProjectRequest request) {
        return projectService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        projectService.deleteById(id);
    }
}