package com.bassim.agilflowplatforme.web;

import com.bassim.agilflowplatforme.dto.projectmember.AddProjectMemberRequest;
import com.bassim.agilflowplatforme.dto.projectmember.ProjectMemberResponse;
import com.bassim.agilflowplatforme.services.ProjectMemberService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/project-members")
public class ProjectMemberController {

    private final ProjectMemberService service;

    public ProjectMemberController(ProjectMemberService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProjectMemberResponse> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public ProjectMemberResponse getById(@PathVariable UUID id) {
        return service.findById(id);
    }

    @PostMapping
    public ProjectMemberResponse add(@Valid @RequestBody AddProjectMemberRequest request) {
        return service.create(request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        service.deleteById(id);
    }
}