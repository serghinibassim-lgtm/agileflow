package com.bassim.agilflowplatforme.web;

import com.bassim.agilflowplatforme.dto.sprintbacklog.AddSprintBacklogItemRequest;
import com.bassim.agilflowplatforme.dto.sprintbacklog.SprintBacklogItemResponse;
import com.bassim.agilflowplatforme.services.SprintBacklogService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/sprint-backlog")
public class SprintBacklogController {

    private final SprintBacklogService service;

    public SprintBacklogController(SprintBacklogService service) {
        this.service = service;
    }

    @GetMapping
    public List<SprintBacklogItemResponse> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public SprintBacklogItemResponse getById(@PathVariable UUID id) {
        return service.findById(id);
    }

    @PostMapping
    public SprintBacklogItemResponse add(@Valid @RequestBody AddSprintBacklogItemRequest request) {
        return service.create(request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        service.deleteById(id);
    }
}